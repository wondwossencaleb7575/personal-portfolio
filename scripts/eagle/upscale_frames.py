"""
Step 1b of the eagle pipeline: AI upscaling (Real-ESRGAN, see realesrgan_onnx.py).

For every frame: crop a fixed-size window around the eagle (the window follows
the bird's *smoothed* path, so the crop itself never jitters), upscale it 4×
with Real-ESRGAN, then supersample down to 2× with Lanczos. The general model
removes the source's compression smear and restores edges; the 4× → 2×
supersampling keeps it clean rather than over-sharpened.

  python upscale_frames.py frames rough_mattes model.onnx out_frames [--crop 1024x640]

`rough_mattes` (any quick cut-out, e.g. ISNet) are only used to find the bird.
Writes out_frames/NNNN.png at 2× the crop size, plus crops.json (the window per frame).
"""

import argparse
import glob
import json
import os

import numpy as np
import onnxruntime as ort
from PIL import Image


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames")
    ap.add_argument("mattes")
    ap.add_argument("model")
    ap.add_argument("out")
    ap.add_argument("--crop", default="1024x640")
    args = ap.parse_args()
    cw, ch = (int(v) for v in args.crop.split("x"))
    os.makedirs(args.out, exist_ok=True)

    names = sorted(os.path.basename(p) for p in glob.glob(os.path.join(args.frames, "*.png")))
    centres = []
    for name in names:
        m = np.asarray(Image.open(os.path.join(args.mattes, name)).convert("L")) > 128
        ys, xs = np.nonzero(m)
        centres.append((xs.mean(), ys.mean()))
    centres = np.array(centres)
    # One wing beat (25 frames) of smoothing: the window follows the bird, not its flapping.
    pad = 12
    padded = np.pad(centres, ((pad, pad), (0, 0)), mode="edge")
    smooth = np.stack([np.convolve(padded[:, i], np.ones(25) / 25, mode="valid") for i in range(2)], axis=1)

    options = ort.SessionOptions()
    options.intra_op_num_threads = os.cpu_count() or 4
    session = ort.InferenceSession(args.model, options, providers=["CPUExecutionProvider"])

    crops = {}
    for name, (cx, cy) in zip(names, smooth):
        image = Image.open(os.path.join(args.frames, name)).convert("RGB")
        x0 = int(round(min(max(cx - cw / 2, 0), image.width - cw)))
        y0 = int(round(min(max(cy - ch / 2, 0), image.height - ch)))
        crop = image.crop((x0, y0, x0 + cw, y0 + ch))
        x = (np.asarray(crop, np.float32) / 255).transpose(2, 0, 1)[None]
        y = session.run(None, {"input": x})[0][0].transpose(1, 2, 0)
        up = Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8))
        up.resize((cw * 2, ch * 2), Image.LANCZOS).save(os.path.join(args.out, name))
        crops[name] = [x0, y0, cw, ch]
        print(name, x0, y0, flush=True)
    with open(os.path.join(args.out, "crops.json"), "w") as f:
        json.dump(crops, f)


if __name__ == "__main__":
    main()
