"""
Builds the hero eagle (public/hero/eagle/) from Caleb's eagle picture.

  python build_picture_eagle.py eagle.png sr.onnx out/

  sr.onnx: Real-ESRGAN realesr-general-x4v3, made with realesrgan_onnx.py:
    python realesrgan_onnx.py convert realesr-general-x4v3.pth realesr-general-wdn-x4v3.pth sr.onnx --denoise 0.5

Steps (build-time only; nothing here ships to visitors):
  1. AI-upscale the whole picture 4× (Real-ESRGAN, BSD-3) — it is only 750 px
     wide and JPEG-compressed;
  2. cut the eagle out (rembg's BiRefNet) and keep only the bird: the
     picture's own spark trail and background are dropped (the site's scene
     provides the atmosphere);
  3. tighten the matte by a hair and decontaminate edge colours against the
     dark background;
  4. crop around the bird and write transparent WebP: large (laptops and
     desktops, sharp on Retina) and standard (tablets and phones).

Needs Python 3 with numpy, opencv-python-headless, pillow, pymatting,
onnxruntime and rembg.
"""

import argparse
import json
import os

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image
from pymatting import estimate_foreground_ml
from rembg import new_session, remove

SIZES = {"large": 2048, "standard": 1024}  # output width of the cropped bird frame
MARGIN = 0.06  # empty space around the bird, as a share of its size (room for the rim light)


def upscale(image: Image.Image, model: str) -> Image.Image:
    options = ort.SessionOptions()
    options.intra_op_num_threads = os.cpu_count() or 4
    session = ort.InferenceSession(model, options, providers=["CPUExecutionProvider"])
    x = (np.asarray(image.convert("RGB"), np.float32) / 255).transpose(2, 0, 1)[None]
    y = session.run(None, {"input": x})[0][0].transpose(1, 2, 0)
    return Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8))


def keep_bird(alpha: np.ndarray) -> np.ndarray:
    """Zero faint noise; keep only the largest solid region (the bird), with its soft edge."""
    alpha = np.where(alpha < 0.04, 0.0, alpha)
    n, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 0.5).astype(np.uint8), 8)
    if n > 2:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        region = cv2.dilate((labels == keep).astype(np.uint8), np.ones((31, 31), np.uint8))
        alpha = alpha * region
    return alpha


def choke(alpha: np.ndarray) -> np.ndarray:
    eroded = cv2.erode(alpha.astype(np.float32), np.ones((3, 3), np.uint8)).astype(np.float64)
    return alpha * 0.4 + eroded * 0.6


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("model")
    ap.add_argument("out")
    ap.add_argument("--matting-model", default="birefnet-general")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    big = upscale(Image.open(args.image), args.model)
    print("upscaled to", big.size, flush=True)
    matte = remove(big, session=new_session(args.matting_model), only_mask=True)
    image = np.asarray(big, np.float64) / 255
    alpha = choke(keep_bird(np.asarray(matte, np.float64) / 255))
    colour = estimate_foreground_ml(image, alpha)

    ys, xs = np.nonzero(alpha > 0.02)
    w, h = xs.max() - xs.min(), ys.max() - ys.min()
    pad_x, pad_y = int(w * MARGIN), int(h * MARGIN)
    x0, y0 = max(0, xs.min() - pad_x), max(0, ys.min() - pad_y)
    x1, y1 = min(alpha.shape[1], xs.max() + pad_x), min(alpha.shape[0], ys.max() + pad_y)
    rgba = np.concatenate([colour, alpha[..., None]], axis=2)[y0:y1, x0:x1]
    crop = Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    print("bird frame", crop.size, flush=True)

    manifest = {}
    for name, width in SIZES.items():
        width = min(width, crop.width)
        height = round(crop.height * width / crop.width)
        path = os.path.join(args.out, f"eagle-{name}.webp")
        crop.resize((width, height), Image.LANCZOS).save(path, "WEBP", quality=88, method=6, exact=True)
        manifest[name] = {"width": width, "height": height, "bytes": os.path.getsize(path)}
    print(json.dumps(manifest))


if __name__ == "__main__":
    main()
