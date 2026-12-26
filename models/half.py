"""Halves the size of an ONNX model: its large tables are kept as float16 and turned back into float32 when it is loaded.

The computation stays in float32, so the results stay the same to within the rounding of the weights.

    python half.py model.onnx smaller.onnx
"""
import sys

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper

SMALLEST = 1024  # Values. Fewer are not worth another node.


def halve(model):
    graph = model.graph
    casts = []
    for tensor in graph.initializer:
        if tensor.data_type != TensorProto.FLOAT or np.prod(tensor.dims) < SMALLEST:
            continue
        values = numpy_helper.to_array(tensor)
        if np.abs(values).max() > np.finfo(np.float16).max:
            continue
        name = tensor.name
        tensor.CopyFrom(numpy_helper.from_array(values.astype(np.float16), name + "_half"))
        casts.append(helper.make_node("Cast", [name + "_half"], [name], name=name + "_whole", to=TensorProto.FLOAT))
    # Constants that are nodes come first in the order of the graph, and so do these.
    nodes = casts + list(graph.node)
    del graph.node[:]
    graph.node.extend(nodes)
    # No use to anybody who only runs it.
    del graph.value_info[:]
    for node in graph.node:
        node.doc_string = ""
        del node.metadata_props[:]
    return model


if __name__ == "__main__":
    source, target = sys.argv[1:]
    small = halve(onnx.load(source))
    onnx.checker.check_model(small)
    onnx.save(small, target)
