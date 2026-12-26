"""Makes remove.onnx, which fills the place of what is taken out of a photo, from Big-LaMa by Roman Suvorov and others (Apache-2.0).

    pip install torch onnx
    # https://github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt holds the weights of the authors.
    python remove.py big-lama.pt large.onnx
    python half.py large.onnx remove.onnx

The files that others have made of it only take 512 x 512. This one takes any sides that are multiples of 8. The network looks at
all of the photo at once with Fourier transforms, which are written as products of matrices here: that is faster for its small
sizes than the DFT step of ONNX Runtime.
"""
import math
import sys

import torch
from torch import nn


def waves(size, count):
    """Cosines and sines of the first [count] frequencies for [size] places, scaled so that going there and back changes nothing."""
    places = torch.arange(size, dtype=torch.float32)
    angles = 2 * math.pi / size * places[:, None] * torch.arange(count, dtype=torch.float32)[None]
    return torch.cos(angles) / size**0.5, torch.sin(angles) / size**0.5


class Spectrum(nn.Module):
    """Mixes all places of the picture: a convolution of its frequencies."""

    def __init__(self, channels):
        super().__init__()
        self.conv_layer = nn.Conv2d(2 * channels, 2 * channels, 1, bias=False)
        self.bn = nn.BatchNorm2d(2 * channels)

    def forward(self, x):
        channels, height, width = x.shape[1], x.shape[2], x.shape[3]
        half = width // 2 + 1
        cos_x, sin_x = waves(width, half)
        cos_y, sin_y = waves(height, height)
        real, imaginary = x @ cos_x, -(x @ sin_x)
        real, imaginary = cos_y @ real + sin_y @ imaginary, cos_y @ imaginary - sin_y @ real
        # Real and imaginary parts of one channel lie beside each other in the weights.
        both = torch.stack((real, imaginary), 2).reshape(1, 2 * channels, height, half)
        both = torch.relu(self.bn(self.conv_layer(both))).reshape(1, channels, 2, height, half)
        real, imaginary = both[:, :, 0], both[:, :, 1]
        real, imaginary = cos_y @ real - sin_y @ imaginary, cos_y @ imaginary + sin_y @ real
        # All but the first and the last frequency stand for a second one that was left out.
        twice = torch.cat((torch.ones(1), torch.full((half - 2,), 2.0), torch.ones(1)))
        return (real * twice) @ cos_x.T - (imaginary * twice) @ sin_x.T


class Everywhere(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.conv1 = nn.Sequential(nn.Conv2d(channels, channels // 2, 1, bias=False), nn.BatchNorm2d(channels // 2), nn.ReLU())
        self.fu = Spectrum(channels // 2)
        self.conv2 = nn.Conv2d(channels // 2, channels, 1, bias=False)

    def forward(self, x):
        x = self.conv1(x)
        return self.conv2(x + self.fu(x))


def near(channels, out, size=3, stride=1, padding=1):
    return nn.Conv2d(channels, out, size, stride, padding, bias=False, padding_mode="reflect" if padding else "zeros")


class Paths(nn.Module):
    def __init__(self):
        super().__init__()
        self.convl2l, self.convl2g = near(LOCAL, LOCAL), near(LOCAL, GLOBAL)
        self.convg2l, self.convg2g = near(GLOBAL, LOCAL), Everywhere(GLOBAL)

    def forward(self, l, g):
        return self.convl2l(l) + self.convg2l(g), self.convl2g(l) + self.convg2g(g)


class Step(nn.Module):
    def __init__(self):
        super().__init__()
        self.ffc, self.bn_l, self.bn_g = Paths(), nn.BatchNorm2d(LOCAL), nn.BatchNorm2d(GLOBAL)

    def forward(self, l, g):
        l, g = self.ffc(l, g)
        return torch.relu(self.bn_l(l)), torch.relu(self.bn_g(g))


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv1, self.conv2 = Step(), Step()

    def forward(self, both):
        l, g = both
        more_l, more_g = self.conv2(*self.conv1(l, g))
        return l + more_l, g + more_g


class Down(nn.Module):
    def __init__(self, channels, out, **how):
        super().__init__()
        self.ffc = nn.ModuleDict({"convl2l": near(channels, out, **how)})
        self.bn_l = nn.BatchNorm2d(out)

    def forward(self, x):
        return torch.relu(self.bn_l(self.ffc["convl2l"](x)))


class Split(nn.Module):
    """The last step down, where the two paths begin."""

    def __init__(self):
        super().__init__()
        self.ffc = nn.ModuleDict({"convl2l": near(256, LOCAL, stride=2), "convl2g": near(256, GLOBAL, stride=2)})
        self.bn_l, self.bn_g = nn.BatchNorm2d(LOCAL), nn.BatchNorm2d(GLOBAL)

    def forward(self, x):
        return torch.relu(self.bn_l(self.ffc["convl2l"](x))), torch.relu(self.bn_g(self.ffc["convl2g"](x)))


class Join(nn.Module):
    def forward(self, both):
        return torch.cat(both, 1)


LOCAL, GLOBAL = 128, 384


class Lama(nn.Module):
    def __init__(self):
        super().__init__()

        def up(channels):
            return nn.ConvTranspose2d(channels, channels // 2, 3, 2, 1, 1), nn.BatchNorm2d(channels // 2), nn.ReLU()

        self.model = nn.Sequential(
            nn.ReflectionPad2d(3), Down(4, 64, size=7, padding=0), Down(64, 128, stride=2), Down(128, 256, stride=2), Split(),
            *(Block() for _ in range(18)), Join(), *up(512), *up(256), *up(128), nn.ReflectionPad2d(3), nn.Conv2d(64, 3, 7), nn.Sigmoid(),
        )

    def forward(self, image, mask):
        return self.model(torch.cat((image * (1 - mask), mask), 1))


def load(weights):
    theirs = torch.jit.load(weights, map_location="cpu").eval()
    ours = Lama().eval()
    ours.load_state_dict({name.removeprefix("generator."): value for name, value in theirs.state_dict().items()})
    return theirs, ours


if __name__ == "__main__":
    source, target = sys.argv[1:]
    theirs, ours = load(source)
    image, mask = torch.rand(1, 3, 256, 192), torch.zeros(1, 1, 256, 192)
    mask[..., 80:160, 40:120] = 1
    with torch.no_grad():
        difference = (theirs(image, mask) - ours(image, mask))[..., 80:160, 40:120].abs().max().item()
        assert difference < 1e-3, f"not the same network: {difference}"
        torch.onnx.export(
            ours, (image, mask), target, input_names=["image", "mask"], output_names=["filled"], opset_version=17, dynamo=False,
            dynamic_axes={name: {2: "height", 3: "width"} for name in ("image", "mask", "filled")},
        )
    print(f"{target}: off by {difference:.1e}")
