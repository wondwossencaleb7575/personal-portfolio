"""
Builds the hero eagle assets (public/hero/eagle/) from Caleb's reference footage.

The source footage is NOT stored in the repository. To rebuild:

  1. Extract the frames (the current hero: the whole 5 s PixVerse clip, 121 frames):
       ffmpeg -i eagle.mp4 -start_number 0 frames/%04d.png
  2. Find the bird with a quick cut-out (rembg's ISNet):
       rembg p -m isnet-general-use -om frames rough
  3. AI-upscale to 2× (Real-ESRGAN, no PyTorch needed); the bird fills most of
     this clip, so the window is the whole frame:
       python realesrgan_onnx.py convert realesr-general-x4v3.pth realesr-general-wdn-x4v3.pth sr.onnx --denoise 0.5
       python upscale_frames.py frames rough sr.onnx frames2x --crop 1024x592
  4. Precise mattes on the upscaled frames (rembg's BiRefNet), same names:
       rembg p -m birefnet-general -om frames2x mattes2x
  5. Run this script (Python 3 with numpy, opencv-python-headless, pillow, pymatting):
       python build_eagle_assets.py frames2x mattes2x out --scale 2 --fps 24 \
         --loop-start 0 --loop-end 98 --seam 8 --still 4 \
         --sizes large=1536x1024,standard=864x576 --crops frames2x/crops.json \
         --fade '{"top": 120, "bottom": 48, "boxes": [[790, 0, 1024, 100, 44]]}'
     (--fade: the clip's frame cuts the raised wing at its top edge, and its
     top-right corner carries the source's watermark; both fade out softly.)

It then:
  - knocks out sky the matting kept (gaps between flight feathers, the
    outline): pixels that match a reconstructed clean sky plate and are
    neutral-to-cool (the warm-white head and tail are never touched);
  - cleans each matte (drops specks, keeps the bird) and decontaminates the
    edge colours: the footage's chroma subsampling bleeds sky blue into the
    bird's outline, so edge pixels take their colour from the bird's own
    interior and are capped at its local brightness (no pale fringe against
    the dark scene);
  - removes the slow drift and size change of the handheld shot (a smooth cubic
    fit over the clip — no bias at its ends), keeping the bird's own body motion;
  - makes the loop seamless: the bird's position offset between the loop's start
    and the frames after its end (measured on pose-matched frames) is spread as a
    tiny drift across the whole loop, and the seam frames are *morphed* (dense
    optical flow, both frames warped toward each other while they blend), so
    the wings move from one pose into the other instead of showing both;
  - writes "stacked alpha" video: colour (premultiplied over black) on top,
    matte below — in VP9 WebM and H.264 MP4, large and small;
  - writes one RGBA WebP still for reduced motion and blocked autoplay.
"""

import argparse
import glob
import json
import os
import shutil
import subprocess

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_foreground_ml

# Large: desktop, sized so a Retina screen shows the bird at about 1:1.
# Standard: tablets and phones. Both come from the same upscaled frames; the
# bird is never enlarged beyond them.
ENCODINGS = {"large": (1568, 896), "standard": (896, 512)}
MARGIN = 48  # px of empty space kept around the bird in the large frame (room for the rim light)
SEAM = 6  # default frames cross-faded at the loop seam (short: two poses blended read as a ghost)
FPS = 30


def frame_names(frames_dir, count):
    return sorted(os.path.basename(p) for p in glob.glob(os.path.join(frames_dir, "*.png")))[:count]


def read(path, mode):
    return np.asarray(Image.open(path).convert(mode), np.float64) / 255


SCALE = 1  # input frames' scale relative to the 720p source (set by --scale); kernel sizes follow it


def k(px):
    """A kernel size of `px` source pixels at the input's scale (odd, ≥ 1)."""
    n = max(1, int(round(px * SCALE)))
    return n if n % 2 else n + 1


def clean_matte(alpha):
    """Zero faint noise and keep only the largest solid region (the eagle)."""
    alpha = np.where(alpha < 0.04, 0.0, alpha)
    solid = (alpha > 0.5).astype(np.uint8)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    if n > 2:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        region = cv2.dilate((labels == keep).astype(np.uint8), np.ones((k(25), k(25)), np.uint8))
        alpha = alpha * region
    return alpha


def knock_out_sky(image, alpha):
    """Remove sky the matte kept: match against an inpainted clean plate; spare warm whites (head, tail)."""
    hole = cv2.dilate((alpha > 0.02).astype(np.uint8), np.ones((k(31), k(31)), np.uint8))
    small = cv2.resize((image * 255).astype(np.uint8), None, fx=0.25 / SCALE, fy=0.25 / SCALE, interpolation=cv2.INTER_AREA)
    small_hole = cv2.resize(hole, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    plate = cv2.GaussianBlur(cv2.inpaint(small, small_hole, 9, cv2.INPAINT_TELEA), (0, 0), 4)
    plate = cv2.resize(plate, (image.shape[1], image.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float64) / 255
    distance = np.linalg.norm(image - plate, axis=2) / np.sqrt(3)
    luma = image @ np.array([0.2126, 0.7152, 0.0722])
    coolness = image[..., 2] - image[..., 0]  # sky and cloud are neutral-to-blue; the head is warm
    sky = (distance < 0.13) & (coolness > -0.03) & (luma > 0.6) & (alpha > 0.02)
    soft = cv2.GaussianBlur(sky.astype(np.float32), (0, 0), 1.2 * SCALE)
    return alpha * (1 - np.clip(soft * 1.4, 0, 1))


def fix_edges(fg, alpha):
    """Replace sky-contaminated colour along the outline with the bird's own (see module doc)."""
    interior = cv2.erode((alpha > 0.97).astype(np.uint8), np.ones((k(7), k(7)), np.uint8)).astype(np.float32)
    band = (alpha > 0.01) & (interior < 0.5)
    ycc = cv2.cvtColor(fg.astype(np.float32), cv2.COLOR_RGB2YCrCb)
    eps = 0.03  # far from the body (thin feather tips) the colour relaxes to neutral
    weight = cv2.GaussianBlur(interior, (0, 0), 7 * SCALE)
    out = ycc.copy()
    for c in (1, 2):
        field = (cv2.GaussianBlur(ycc[..., c] * interior, (0, 0), 7 * SCALE) + 0.5 * eps) / (weight + eps)
        out[..., c] = np.where(band, field, ycc[..., c])
    typical = float(np.median(ycc[..., 0][interior > 0.5])) if (interior > 0.5).any() else 0.3
    ceiling = np.maximum(cv2.dilate(ycc[..., 0] * interior, np.ones((k(11), k(11)), np.uint8)), typical + 0.06)
    out[..., 0] = np.where(band, np.minimum(ycc[..., 0], ceiling + 0.02), ycc[..., 0])
    return np.clip(cv2.cvtColor(out, cv2.COLOR_YCrCb2RGB), 0, 1).astype(np.float64)


def choke(alpha):
    """Pull the matte in by about one source pixel: drops the dark overshoot line the
    upscaler leaves just outside the outline."""
    eroded = cv2.erode(alpha.astype(np.float32), np.ones((k(1), k(1)), np.uint8)).astype(np.float64)
    return alpha * 0.35 + eroded * 0.65


def find_head(colour, alpha):
    """Centre of the white head: the largest bright, warm blob in the upper part of the bird."""
    luma = colour @ np.array([0.2126, 0.7152, 0.0722])
    warm = colour[..., 0] - colour[..., 2]
    body = alpha > 0.9
    if body.sum() < 100:
        return None
    bright = np.percentile(luma[body], 97.5)  # relative: the head is the bird's brightest plumage
    blobs = (body & (luma >= bright) & (warm > -0.05)).astype(np.uint8)
    n, _, stats, centres = cv2.connectedComponentsWithStats(blobs, 8)
    ys, xs = np.nonzero(alpha > 0.5)
    if n < 2 or not len(ys):
        return None
    limit = ys.min() + 0.7 * (ys.max() - ys.min())
    middle, half_span = xs.mean(), (xs.max() - xs.min()) / 2
    # On the body's centre line (pale underwings sit far out toward the tips), in its upper part.
    candidates = [
        j for j in range(1, n)
        if centres[j][1] < limit and abs(centres[j][0] - middle) < 0.3 * half_span and stats[j, cv2.CC_STAT_AREA] > 40 * SCALE * SCALE
    ]
    return np.array(centres[max(candidates, key=lambda j: stats[j, cv2.CC_STAT_AREA])]) if candidates else None


def morph(colour_from, alpha_from, colour_to, alpha_to, t):
    """Flow-based morph: t = 0 → the `from` frame, 1 → the `to` frame, wings carried along the flow."""
    def feature(colour, alpha):  # plumage brightness (the white head leads) + silhouette, 8-bit for DIS flow
        luma = colour @ np.array([0.2126, 0.7152, 0.0722])
        return (np.clip(alpha * 0.3 + luma * alpha * 1.1, 0, 1) * 255).astype(np.uint8)

    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f_from, f_to = feature(colour_from, alpha_from), feature(colour_to, alpha_to)
    flow_to_from = dis.calc(f_to, f_from, None)  # to(x) ≈ from(x + flow)
    flow_from_to = dis.calc(f_from, f_to, None)  # from(x) ≈ to(x + flow)
    h, w = alpha_from.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))

    # The head is small and moves differently from the wings, so the flow misses it.
    # Guide it: around each head, blend in the measured head displacement.
    head_from, head_to = find_head(colour_from, alpha_from), find_head(colour_to, alpha_to)
    if head_from is not None and head_to is not None:
        sigma = 38 * SCALE
        for flow, centre, shift in ((flow_to_from, head_to, head_from - head_to), (flow_from_to, head_from, head_to - head_from)):
            weight = np.exp(-((gx - centre[0]) ** 2 + (gy - centre[1]) ** 2) / (2 * sigma * sigma))[..., None]
            flow[:] = flow * (1 - weight) + shift.astype(np.float32) * weight

    def warp(image, flow, amount):
        return cv2.remap(image.astype(np.float32), gx + flow[..., 0] * amount, gy + flow[..., 1] * amount, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

    from_c, from_a = warp(colour_from, flow_to_from, t), warp(alpha_from, flow_to_from, t)
    to_c, to_a = warp(colour_to, flow_from_to, 1 - t), warp(alpha_to, flow_from_to, 1 - t)
    return np.clip(from_c * (1 - t) + to_c * t, 0, 1), np.clip(from_a * (1 - t) + to_a * t, 0, 1)


def smooth(values, window):
    """Centred moving average with edge padding."""
    pad = window // 2
    padded = np.pad(values, ((pad, pad), (0, 0)) if values.ndim == 2 else (pad, pad), mode="edge")
    kernel = np.ones(window) / window
    if values.ndim == 1:
        return np.convolve(padded, kernel, mode="valid")
    return np.stack([np.convolve(padded[:, i], kernel, mode="valid") for i in range(values.shape[1])], axis=1)


def source_fade(shape, crop, spec):
    """Alpha multiplier for one frame, from fades defined in *source* pixels.

    For sources whose subject runs off the frame (a clipped wingtip would end
    in a hard straight line) or carries a corner logo: the matte fades to
    zero softly toward the given edges and inside the given boxes.
    spec: {"top": px, "bottom": px, "boxes": [[x0, y0, x1, y1, feather], ...]}
    crop: [x0, y0, w, h] of this frame's window in the source (upscale_frames.py's crops.json).
    """
    h, w = shape
    x0, y0, cw, ch = crop
    ys = y0 + (np.arange(h) + 0.5) * ch / h
    xs = x0 + (np.arange(w) + 0.5) * cw / w
    source_h = spec.get("source_height", y0 + ch)

    def ramp(d, width):
        t = np.clip(d / max(width, 1e-6), 0, 1)
        return t * t * (3 - 2 * t)

    fade = np.ones(shape)
    if spec.get("top"):
        fade *= ramp(ys, spec["top"])[:, None]
    if spec.get("bottom"):
        fade *= ramp(source_h - ys, spec["bottom"])[:, None]
    for bx0, by0, bx1, by1, feather in spec.get("boxes", []):
        inside_x = np.minimum(ramp(xs - bx0, feather), ramp(bx1 - xs, feather))
        inside_y = np.minimum(ramp(ys - by0, feather), ramp(by1 - ys, feather))
        fade *= 1 - np.minimum(inside_y[:, None], inside_x[None, :])
    return fade


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames")
    ap.add_argument("mattes")
    ap.add_argument("out")
    ap.add_argument("--loop-start", type=int, required=True)
    ap.add_argument("--loop-end", type=int, required=True, help="first frame NOT in the loop (it matches loop-start)")
    ap.add_argument("--still", type=int, required=True, help="frame used for the still")
    ap.add_argument("--work", default=None, help="scratch directory for the stacked PNG sequence")
    ap.add_argument("--scale", type=float, default=1, help="input frames' scale relative to the 720p source")
    ap.add_argument("--seam", type=int, default=SEAM, help="frames cross-faded at the loop seam")
    ap.add_argument("--fps", type=float, default=FPS, help="frame rate of the source (keeps its natural speed)")
    ap.add_argument("--sizes", default=None, help="output frame sizes, e.g. large=1536x1024,standard=864x576")
    ap.add_argument("--crops", default=None, help="crops.json from upscale_frames.py (needed for --fade)")
    ap.add_argument("--fade", default=None, help='JSON edge/box fades in source px, e.g. {"top": 56, "boxes": [[800, 0, 1012, 86, 24]]}')
    args = ap.parse_args()
    global SCALE
    SCALE = args.scale

    a, b, seam = args.loop_start, args.loop_end, args.seam
    count = b + seam
    names = frame_names(args.frames, count)
    if len(names) < count:
        raise SystemExit(f"need {count} frames, found {len(names)}")

    if args.sizes:
        ENCODINGS.clear()
        for part in args.sizes.split(","):
            name, size = part.split("=")
            ENCODINGS[name] = tuple(int(v) for v in size.split("x"))
    crops = json.load(open(args.crops)) if args.crops else {}
    fade_spec = json.loads(args.fade) if args.fade else None

    # 1. Mattes + decontaminated foreground colour, one frame at a time, kept as
    #    8-bit (large upscaled frames would not fit in memory as floats).
    fgs, alphas = [], []
    for name in names:
        img = read(os.path.join(args.frames, name), "RGB")
        alpha = choke(clean_matte(knock_out_sky(img, read(os.path.join(args.mattes, name), "L"))))
        fg = fix_edges(estimate_foreground_ml(img, alpha), alpha)
        if fade_spec:  # last, on transparency only: colour work must not see the fade as an edge
            alpha = alpha * source_fade(alpha.shape, crops[name], fade_spec)
        fgs.append((fg * 255 + 0.5).astype(np.uint8))
        alphas.append((alpha * 255 + 0.5).astype(np.uint8))
        print("matte", name, flush=True)

    # 2. Stabilise: remove the slow drift / zoom of the shot, keep the body's own motion.
    centres, areas = [], []
    for alpha in alphas:
        ys, xs = np.nonzero(alpha > 127)
        centres.append((xs.mean(), ys.mean()))
        areas.append(float((alpha > 127).sum()))
    centres, areas = np.array(centres), np.array(areas)
    t_all = np.arange(len(centres))
    drift = np.stack([np.polyval(np.polyfit(t_all, centres[:, i], 3), t_all) for i in range(2)], axis=1)
    trend = np.polyval(np.polyfit(t_all, areas, 3), t_all)
    reference_area = trend[a:b].mean()
    scales = np.sqrt(reference_area / trend)

    # Union of the stabilised silhouettes → one global fit for the output frame.
    h, w = alphas[0].shape
    boxes = []
    for i, alpha in enumerate(alphas):
        ys, xs = np.nonzero(alpha > 5)
        boxes.append(((xs.min() - drift[i, 0]) * scales[i], (xs.max() - drift[i, 0]) * scales[i], (ys.min() - drift[i, 1]) * scales[i], (ys.max() - drift[i, 1]) * scales[i]))
    boxes = np.array(boxes)
    left, right, top, bottom = boxes[:, 0].min(), boxes[:, 1].max(), boxes[:, 2].min(), boxes[:, 3].max()
    W, H = ENCODINGS["large"]
    fit = min((W - 2 * MARGIN) / (right - left), (H - 2 * MARGIN) / (bottom - top), 1.0)
    centre_x, centre_y = (left + right) / 2, (top + bottom) / 2
    print(f"fit scale {fit:.3f}; union {right - left:.0f}x{bottom - top:.0f}px")

    def place(i, image, shift):
        s = scales[i] * fit
        m = np.float32([[s, 0, W / 2 - (drift[i, 0] + centre_x / scales[i]) * s + shift[0]], [0, s, H / 2 - (drift[i, 1] + centre_y / scales[i]) * s + shift[1]]])
        return cv2.warpAffine(image.astype(np.float32) / 255, m, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

    def placed(i, shift=(0.0, 0.0)):
        return np.clip(place(i, fgs[i], shift), 0, 1), np.clip(place(i, alphas[i], shift), 0, 1)

    def centroid(alpha):
        ys, xs = np.nonzero(alpha > 0.5)
        return np.array([xs.mean(), ys.mean()])

    # Loop drift correction: offset between the loop's first frames and the
    # (pose-matched) frames after its end, spread linearly over the loop.
    length = b - a
    offset = np.mean([centroid(placed(a + j)[1]) - centroid(placed(b + j)[1]) for j in range(seam)], axis=0)
    print(f"seam offset {offset[0]:+.1f},{offset[1]:+.1f}px spread over {length} frames", flush=True)

    def ramp(position):
        return tuple(offset * position / length)

    # 3 + 4. Seamless loop (the first `seam` frames fade in from the frames that
    # follow the loop's end) → stacked-alpha frames → video.
    os.makedirs(args.out, exist_ok=True)
    work = args.work or os.path.join(args.out, "_frames")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    for i in range(length):
        colour, alpha = placed(a + i, ramp(i))
        if i < seam:
            t = (i + 1) / (seam + 1)
            t = t * t * (3 - 2 * t)
            c2, a2 = placed(b + i, ramp(length + i))  # continues frame b-1, aligned with frame a+i
            colour, alpha = morph(c2, a2, colour, alpha, t)
        premultiplied = colour * alpha[..., None]
        stacked = np.concatenate([premultiplied, np.repeat(alpha[..., None], 3, axis=2)], axis=0)
        Image.fromarray((stacked * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, f"{i:04d}.png"))

    for name, (fw, fh) in ENCODINGS.items():
        scale = f"scale={fw}:{fh * 2}:flags=lanczos"
        src = ["ffmpeg", "-v", "error", "-y", "-framerate", str(args.fps), "-i", os.path.join(work, "%04d.png"), "-vf", scale, "-an"]
        subprocess.run(src + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "25", "-row-mt", "1", "-deadline", "good", "-cpu-used", "1", "-pix_fmt", "yuv420p", os.path.join(args.out, f"flight-{name}.webm")], check=True)
        subprocess.run(src + ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-profile:v", "main", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(args.out, f"flight-{name}.mp4")], check=True)

    # 5. Still (straight colour + real alpha).
    colour, alpha = placed(args.still, ramp(args.still - a))
    rgba = np.concatenate([colour, alpha[..., None]], axis=2)
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(args.out, "still.webp"), "WEBP", quality=86, method=6)

    if not args.work:
        shutil.rmtree(work)
    for f in sorted(os.listdir(args.out)):
        print(f, os.path.getsize(os.path.join(args.out, f)))


if __name__ == "__main__":
    main()
