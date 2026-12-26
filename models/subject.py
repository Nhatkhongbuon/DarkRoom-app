"""Makes subject.onnx, which finds what a photo is about, from BiRefNet_lite by Peng Zheng and others (MIT).

    pip install torch onnx einops
    git clone https://github.com/ZhengPeng7/BiRefNet          # Made with commit f795b9a.
    # The weights are in its release v1: BiRefNet-general-bb_swin_v1_tiny-epoch_232.pth.
    python subject.py BiRefNet weights.pth large.onnx
    python half.py large.onnx subject.onnx

The files that others have made of it only take squares of 1024 x 1024. This one takes any sides that are multiples of 64,
which saves memory for a photo that is no square, and has DeformConv as one step instead of thousands.
"""
import importlib
import sys
import types
from pathlib import Path

import torch


class Deform(torch.autograd.Function):
    """What stands for torchvision's deform_conv2d, as torch cannot write that to an ONNX file. It does not calculate."""

    @staticmethod
    def forward(ctx, x, weight, offset, mask, bias, padding):
        return torch.zeros(x.shape[0], weight.shape[0], x.shape[2], x.shape[3])

    @staticmethod
    def symbolic(g, x, weight, offset, mask, bias, padding):
        out, _, high, wide = weight.type().sizes()
        if bias is None:
            bias = g.op("Constant", value_t=torch.zeros(out))
        return g.op(
            "DeformConv", x, weight, offset, bias, mask, kernel_shape_i=[high, wide], pads_i=[padding] * 4, strides_i=[1, 1],
            dilations_i=[1, 1], group_i=1, offset_group_i=1,
        ).setType(x.type().with_sizes([None, out, None, None]))


def deform_conv2d(input, offset, weight, bias=None, stride=1, padding=0, mask=None):
    return Deform.apply(input, weight, offset, mask, bias, padding if isinstance(padding, int) else padding[0])


class Same(torch.nn.Identity):
    def __init__(self, *_, **__):
        super().__init__()


class Hub:
    def __init_subclass__(cls, **_):
        pass


def stand_in(name, **contents):
    """The model's code also loads what is only for its training, which is large."""
    module = types.ModuleType(name)
    module.__path__ = []
    for key, value in contents.items():
        setattr(module, key, value)
    sys.modules[name] = module


def load(folder, weights):
    nothing = lambda *_, **__: None
    stand_in("torchvision")
    stand_in("torchvision.ops", deform_conv2d=deform_conv2d)
    stand_in("torchvision.models", **dict.fromkeys(["vgg16", "vgg16_bn", "VGG16_Weights", "VGG16_BN_Weights", "resnet50", "ResNet50_Weights"]))
    stand_in("timm")
    stand_in("timm.layers", DropPath=Same, to_2tuple=lambda x: x if isinstance(x, tuple) else (x, x), trunc_normal_=nothing)
    stand_in("kornia")
    stand_in("kornia.filters", laplacian=nothing)
    stand_in("huggingface_hub", PyTorchModelHubMixin=Hub)
    stand_in("dataset", class_labels_TR_sorted=[])
    sys.path.insert(0, str(folder))
    config = importlib.import_module("config")
    source = (folder / "config.py").read_text()
    for old, new in [
        ("        ][3]\n        self.freeze_bb", "        ][6]\n        self.freeze_bb"),  # swin_v1_t, the smallest one.
        ("self.compile = True", "self.compile = False"),
        ("self.SDPA_enabled = True", "self.SDPA_enabled = False"),
    ]:
        assert source.count(old) == 1, f"BiRefNet has changed: {old}"
        source = source.replace(old, new)
    exec(compile(source, "config.py", "exec"), config.__dict__)
    model = importlib.import_module("models.birefnet").BiRefNet(bb_pretrained=False).eval()
    model.load_state_dict({key.removeprefix("module.").removeprefix("_orig_mod."): value for key, value in weights.items()})
    return model


class Shares(torch.nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, image):
        return torch.sigmoid(self.model(image)[-1])


if __name__ == "__main__":
    folder, weights, target = map(Path, sys.argv[1:])
    model = Shares(load(folder, torch.load(weights, map_location="cpu", weights_only=True)))
    sizes = {2: "h", 3: "w"}
    with torch.no_grad():
        torch.onnx.export(
            model, (torch.rand(1, 3, 1024, 1024),), str(target), opset_version=19, input_names=["image"], output_names=["mask"],
            dynamic_axes={"image": sizes, "mask": sizes}, dynamo=False,
        )
