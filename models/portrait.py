"""Makes face-marks.onnx and person-parts.onnx, which find a face's eyes, lips and teeth and a person's skin and hair, from the
Face Landmarker and the multiclass Selfie Segmenter of Google's MediaPipe (both Apache-2.0).

    pip install tensorflow-cpu tf2onnx
    # https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task is a zip file.
    # It holds face_landmarks_detector.tflite.
    python portrait.py marks face_landmarks_detector.tflite large.onnx
    python half.py large.onnx face-marks.onnx
    # https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite
    python portrait.py parts selfie_multiclass_256x256.tflite large.onnx
    python half.py large.onnx person-parts.onnx

face-find.onnx, which finds the faces themselves, is YuNet by Shiqi Yu and others (MIT) as it is, that is
models/face_detection_yunet/face_detection_yunet_2023mar.onnx of https://github.com/opencv/opencv_zoo.
"""
import subprocess
import sys

import onnx
from onnx import helper

# Their inputs and outputs under names that tell what they are.
NAMES = {
    "marks": {"input_12": "image", "Identity": "places", "Identity_1": "presence"},
    "parts": {"input_29": "image", "Identity": "likely"},
}


def renamed(model, names):
    for node in model.graph.node:
        node.input[:] = [names.get(name, name) for name in node.input]
        node.output[:] = [names.get(name, name) for name in node.output]
    for value in [*model.graph.input, *model.graph.output]:
        value.name = names.get(value.name, value.name)
    used = [value for value in model.graph.output if value.name in names.values()]
    del model.graph.output[:]
    model.graph.output.extend(used)


def shares(graph):
    """What the network says about each part becomes how much of a pixel belongs to it."""
    graph.node.append(helper.make_node("Softmax", ["likely"], ["shares"], axis=-1))
    graph.output[0].name = "shares"


def modern(graph):
    """The same steps under the names that ONNX has for them today."""
    for node in graph.node:
        for attribute in node.attribute:
            if node.op_type == "Resize" and attribute.s == b"tf_half_pixel_for_nn":
                attribute.s = b"half_pixel"
                next(it for it in node.attribute if it.name == "nearest_mode").s = b"round_prefer_ceil"


if __name__ == "__main__":
    kind, source, target = sys.argv[1:]
    subprocess.run([sys.executable, "-m", "tf2onnx.convert", "--tflite", source, "--output", target, "--opset", "17"], check=True)
    model = onnx.load(target)
    renamed(model, NAMES[kind])
    if kind == "parts":
        shares(model.graph)
    modern(model.graph)
    onnx.checker.check_model(model)
    onnx.save(model, target)
