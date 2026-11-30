"""
Builds the hero eagle assets (public/hero/eagle/) from Caleb's reference footage.

The source footage is NOT stored in the repository. To rebuild:

  1. Extract the frames of the chosen stretch (here 29.5 s, 140 frames):
       ffmpeg -ss 29.5 -i eagle.mp4 -frames:v 140 -start_number 0 frames/%04d.png
  2. Cut the eagle out of every frame (mattes, 8-bit PNG, same names), e.g.
     with rembg's BiRefNet model:  rembg p -m birefnet-general -om frames mattes
  3. Run this script (Python 3 with numpy, opencv-python-headless, pillow, pymatting):
       python build_eagle_assets.py frames mattes out --loop-start 2 --loop-end 128 --still 60

It then:
  - cleans each matte (drops specks, keeps the bird) and decontaminates the
    edge colours: the footage's chroma subsampling bleeds sky blue into the
    bird's outline, so edge pixels take their colour from the bird's own
    interior and are capped at its local brightness (no pale fringe against
    the dark scene);
  - removes the slow drift and size change of the handheld shot (smoothed over
    one wing beat), keeping the bird's own body motion;
  - makes the loop seamless by cross-fading the frames after the loop's end
    into its first frames;
  - writes "stacked alpha" video: colour (premultiplied over black) on top,
    matte below — in VP9 WebM and H.264 MP4, large and small;
  - writes one RGBA WebP still for reduced motion and blocked autoplay.
"""

import argparse
import glob
import os
import shutil
import subprocess

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_foreground_ml

# Frames are sized so the bird is kept at its native resolution (never scaled down,
# never up): the source is 720p and soft, so every pixel of it counts.
LARGE = (896, 512)
SMALL = (672, 384)
MARGIN = 28  # px of empty space kept around the bird in the large frame (room for the rim light)
SEAM = 10  # frames cross-faded at the loop seam
FPS = 30


def load(frames_dir, mattes_dir, count):
    names = sorted(os.path.basename(p) for p in glob.glob(os.path.join(frames_dir, "*.png")))[:count]
    images, alphas = [], []
    for name in names:
        images.append(np.asarray(Image.open(os.path.join(frames_dir, name)).convert("RGB"), np.float64) / 255)
        alphas.append(np.asarray(Image.open(os.path.join(mattes_dir, name)).convert("L"), np.float64) / 255)
    return images, alphas


def clean_matte(alpha):
    """Zero faint noise and keep only the largest solid region (the eagle)."""
    alpha = np.where(alpha < 0.04, 0.0, alpha)
    solid = (alpha > 0.5).astype(np.uint8)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    if n > 2:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        region = cv2.dilate((labels == keep).astype(np.uint8), np.ones((25, 25), np.uint8))
        alpha = alpha * region
    return alpha


def fix_edges(fg, alpha):
    """Replace sky-contaminated colour along the outline with the bird's own (see module doc)."""
    interior = cv2.erode((alpha > 0.97).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32)
    band = (alpha > 0.01) & (interior < 0.5)
    ycc = cv2.cvtColor(fg.astype(np.float32), cv2.COLOR_RGB2YCrCb)
    eps = 0.03  # far from the body (thin feather tips) the colour relaxes to neutral
    weight = cv2.GaussianBlur(interior, (0, 0), 7)
    out = ycc.copy()
    for c in (1, 2):
        field = (cv2.GaussianBlur(ycc[..., c] * interior, (0, 0), 7) + 0.5 * eps) / (weight + eps)
        out[..., c] = np.where(band, field, ycc[..., c])
    typical = float(np.median(ycc[..., 0][interior > 0.5])) if (interior > 0.5).any() else 0.3
    ceiling = np.maximum(cv2.dilate(ycc[..., 0] * interior, np.ones((11, 11), np.uint8)), typical + 0.06)
    out[..., 0] = np.where(band, np.minimum(ycc[..., 0], ceiling + 0.02), ycc[..., 0])
    return np.clip(cv2.cvtColor(out, cv2.COLOR_YCrCb2RGB), 0, 1).astype(np.float64)


def smooth(values, window):
    """Centred moving average with edge padding."""
    pad = window // 2
    padded = np.pad(values, ((pad, pad), (0, 0)) if values.ndim == 2 else (pad, pad), mode="edge")
    kernel = np.ones(window) / window
    if values.ndim == 1:
        return np.convolve(padded, kernel, mode="valid")
    return np.stack([np.convolve(padded[:, i], kernel, mode="valid") for i in range(values.shape[1])], axis=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames")
    ap.add_argument("mattes")
    ap.add_argument("out")
    ap.add_argument("--loop-start", type=int, required=True)
    ap.add_argument("--loop-end", type=int, required=True, help="first frame NOT in the loop (it matches loop-start)")
    ap.add_argument("--still", type=int, required=True, help="frame used for the still")
    ap.add_argument("--work", default=None, help="scratch directory for the stacked PNG sequence")
    args = ap.parse_args()

    a, b = args.loop_start, args.loop_end
    count = b + SEAM
    images, alphas = load(args.frames, args.mattes, count)
    if len(images) < count:
        raise SystemExit(f"need {count} frames, found {len(images)}")

    # 1. Mattes + decontaminated foreground colour.
    fgs = []
    for i, (img, alpha) in enumerate(zip(images, alphas)):
        alpha = clean_matte(alpha)
        alphas[i] = alpha
        fgs.append(fix_edges(estimate_foreground_ml(img, alpha), alpha))

    # 2. Stabilise: remove the slow drift / zoom of the shot, keep the body's own motion.
    centres, areas = [], []
    for alpha in alphas:
        ys, xs = np.nonzero(alpha > 0.5)
        centres.append((xs.mean(), ys.mean()))
        areas.append(float((alpha > 0.5).sum()))
    centres, areas = np.array(centres), np.array(areas)
    drift, trend = smooth(centres, 25), smooth(areas, 25)
    reference_area = trend[a:b].mean()
    scales = np.sqrt(reference_area / trend)

    # Union of the stabilised silhouettes → one global fit for the output frame.
    h, w = alphas[0].shape
    boxes = []
    for i, alpha in enumerate(alphas):
        ys, xs = np.nonzero(alpha > 0.02)
        boxes.append(((xs.min() - drift[i, 0]) * scales[i], (xs.max() - drift[i, 0]) * scales[i], (ys.min() - drift[i, 1]) * scales[i], (ys.max() - drift[i, 1]) * scales[i]))
    boxes = np.array(boxes)
    left, right, top, bottom = boxes[:, 0].min(), boxes[:, 1].max(), boxes[:, 2].min(), boxes[:, 3].max()
    W, H = LARGE
    fit = min((W - 2 * MARGIN) / (right - left), (H - 2 * MARGIN) / (bottom - top), 1.0)
    centre_x, centre_y = (left + right) / 2, (top + bottom) / 2
    print(f"fit scale {fit:.3f}; union {right - left:.0f}x{bottom - top:.0f}px")

    def place(i, image):
        s = scales[i] * fit
        m = np.float32([[s, 0, W / 2 - (drift[i, 0] + centre_x / scales[i]) * s], [0, s, H / 2 - (drift[i, 1] + centre_y / scales[i]) * s]])
        return cv2.warpAffine(image.astype(np.float32), m, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

    placed = []
    for i in range(count):
        alpha = np.clip(place(i, alphas[i]), 0, 1)
        colour = np.clip(place(i, fgs[i]), 0, 1)
        placed.append((colour, alpha))

    # 3. Seamless loop: the first SEAM frames fade in from the frames that follow the loop's end.
    loop = []
    for i in range(b - a):
        colour, alpha = placed[a + i]
        if i < SEAM:
            t = (i + 1) / (SEAM + 1)
            t = t * t * (3 - 2 * t)
            c2, a2 = placed[b + i]
            colour = c2 * (1 - t) + colour * t
            alpha = a2 * (1 - t) + alpha * t
        loop.append((colour, alpha))

    # 4. Stacked-alpha frames → video.
    os.makedirs(args.out, exist_ok=True)
    work = args.work or os.path.join(args.out, "_frames")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    for i, (colour, alpha) in enumerate(loop):
        premultiplied = colour * alpha[..., None]
        stacked = np.concatenate([premultiplied, np.repeat(alpha[..., None], 3, axis=2)], axis=0)
        Image.fromarray((stacked * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, f"{i:04d}.png"))

    for name, (fw, fh) in (("large", LARGE), ("small", SMALL)):
        scale = f"scale={fw}:{fh * 2}:flags=lanczos"
        src = ["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(work, "%04d.png"), "-vf", scale, "-an"]
        subprocess.run(src + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "25", "-row-mt", "1", "-deadline", "good", "-cpu-used", "1", "-pix_fmt", "yuv420p", os.path.join(args.out, f"flight-{name}.webm")], check=True)
        subprocess.run(src + ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-profile:v", "main", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(args.out, f"flight-{name}.mp4")], check=True)

    # 5. Still (straight colour + real alpha).
    colour, alpha = placed[args.still]
    rgba = np.concatenate([colour, alpha[..., None]], axis=2)
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(args.out, "still.webp"), "WEBP", quality=86, method=6)

    if not args.work:
        shutil.rmtree(work)
    for f in sorted(os.listdir(args.out)):
        print(f, os.path.getsize(os.path.join(args.out, f)))


if __name__ == "__main__":
    main()
