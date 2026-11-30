"""
Real-ESRGAN "realesr-general-x4v3" (SRVGGNetCompact) as ONNX, without PyTorch.

Real-ESRGAN (BSD-3-Clause, https://github.com/xinntao/Real-ESRGAN) publishes
its weights as PyTorch checkpoints. This reads them directly (a .pth file is a
zip of raw tensor storages plus a pickle describing them), rebuilds the small
network as an ONNX graph and runs it with onnxruntime on the CPU.

Like the official inference script (--denoise_strength), it blends the
general model with its "wdn" (weak-denoise) sibling: denoise = 1 is the
general model (removes the most compression noise), 0 is the weak-denoise
model (keeps the most texture, and noise).

Usage:
  python realesrgan_onnx.py convert realesr-general-x4v3.pth realesr-general-wdn-x4v3.pth out.onnx --denoise 0.5
"""

import argparse
import collections
import pickle
import zipfile

import numpy as np

_DTYPES = {
    "FloatStorage": np.float32,
    "HalfStorage": np.float16,
    "DoubleStorage": np.float64,
    "LongStorage": np.int64,
    "IntStorage": np.int32,
}


def load_pth(path):
    """Loads a PyTorch checkpoint's tensors as numpy arrays (no torch needed)."""
    archive = zipfile.ZipFile(path)
    prefix = archive.namelist()[0].split("/")[0]

    def rebuild(storage, offset, size, stride, *_):
        if not size:
            return storage[offset : offset + 1].reshape(()).copy()
        itemsize = storage.itemsize
        view = np.lib.stride_tricks.as_strided(storage[offset:], shape=tuple(size), strides=tuple(s * itemsize for s in stride))
        return np.array(view)

    class Unpickler(pickle.Unpickler):
        def find_class(self, module, name):
            if module == "torch._utils" and name == "_rebuild_tensor_v2":
                return rebuild
            if module == "torch" and name.endswith("Storage"):
                return name
            if module == "collections" and name == "OrderedDict":
                return collections.OrderedDict
            raise pickle.UnpicklingError(f"refusing to load {module}.{name}")  # nothing else is allowed to execute

        def persistent_load(self, pid):
            _, storage_type, key, _location, _numel = pid
            data = archive.read(f"{prefix}/data/{key}")
            return np.frombuffer(data, dtype=_DTYPES[storage_type])

    state = Unpickler(archive.open(f"{prefix}/data.pkl")).load()
    return state.get("params", state.get("params_ema", state))


def build_onnx(weights, out_path, upscale=4):
    """SRVGGNetCompact: conv + PReLU, N × (conv + PReLU), conv → pixel shuffle, + nearest-upsampled input."""
    import onnx
    from onnx import TensorProto, helper, numpy_helper

    convs = sorted({int(k.split(".")[1]) for k in weights if k.startswith("body.") and k.endswith(".bias")})
    nodes, inits = [], []
    x = "input"
    for idx in convs:
        w, b = weights[f"body.{idx}.weight"].astype(np.float32), weights[f"body.{idx}.bias"].astype(np.float32)
        inits += [numpy_helper.from_array(w, f"w{idx}"), numpy_helper.from_array(b, f"b{idx}")]
        nodes.append(helper.make_node("Conv", [x, f"w{idx}", f"b{idx}"], [f"c{idx}"], pads=[1, 1, 1, 1], kernel_shape=[3, 3]))
        x = f"c{idx}"
        prelu = f"body.{idx + 1}.weight"
        if prelu in weights:
            slope = weights[prelu].astype(np.float32).reshape(-1, 1, 1)
            inits.append(numpy_helper.from_array(slope, f"p{idx}"))
            nodes.append(helper.make_node("PRelu", [x, f"p{idx}"], [f"a{idx}"]))
            x = f"a{idx}"
    nodes.append(helper.make_node("DepthToSpace", [x], ["shuffled"], blocksize=upscale, mode="CRD"))
    inits.append(numpy_helper.from_array(np.array([1, 1, upscale, upscale], np.float32), "scales"))
    nodes.append(helper.make_node("Resize", ["input", "", "scales"], ["base"], mode="nearest"))
    nodes.append(helper.make_node("Add", ["shuffled", "base"], ["output"]))
    graph = helper.make_graph(
        nodes,
        "srvgg",
        [helper.make_tensor_value_info("input", TensorProto.FLOAT, [1, 3, "h", "w"])],
        [helper.make_tensor_value_info("output", TensorProto.FLOAT, [1, 3, "H", "W"])],
        inits,
    )
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)])
    model.ir_version = 8
    onnx.checker.check_model(model)
    onnx.save(model, out_path)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("convert")
    c.add_argument("general")
    c.add_argument("wdn")
    c.add_argument("out")
    c.add_argument("--denoise", type=float, default=0.5)
    args = ap.parse_args()
    general, wdn = load_pth(args.general), load_pth(args.wdn)
    s = args.denoise
    # Same interpolation as Real-ESRGAN's dni(): [general, wdn] weighted [denoise, 1 - denoise].
    blended = {k: s * general[k].astype(np.float32) + (1 - s) * wdn[k].astype(np.float32) for k in general}
    build_onnx(blended, args.out)
    print("wrote", args.out, "convs:", sum(1 for k in blended if k.endswith(".bias")))


if __name__ == "__main__":
    main()
