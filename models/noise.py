"""Makes the network behind noise.onnx, which takes the noise out of photos, take tiles of any size.

It is the UNet of nind-denoise by Benoit Brummer (GPL-3.0). darktable has made an ONNX file of it, model.onnx in
https://github.com/darktable-org/darktable-ai/releases/download/release-5.6.0/denoise-nind.dtmodel (a zip file), which only takes tiles
of 768 x 768. Nothing in it depends on that, so any sides that are multiples of 16 will do.

    python noise.py model.onnx free.onnx
    python half.py free.onnx noise.onnx
"""
import sys

import onnx

if __name__ == "__main__":
    source, target = sys.argv[1:]
    model = onnx.load(source)
    for value in [*model.graph.input, *model.graph.output]:
        for size, name in zip(value.type.tensor_type.shape.dim[2:], ("height", "width")):
            size.dim_param = name
    onnx.checker.check_model(model)
    onnx.save(model, target)
