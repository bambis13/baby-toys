# BlazeFace（short-range）の .tflite から、face.c が読む順に重みだけを取り出す（16bit 小数のまま）。
#   python weights.py blaze_face_short_range.tflite ../../shared/vendor/face/weights.bin
import sys

import tflite

BO = tflite.BuiltinOperator

src, dst = sys.argv[1:3]
model = tflite.Model.GetRootAs(open(src, 'rb').read(), 0)
graph = model.Subgraphs(0)


def code(op):
    c = model.OperatorCodes(op.OpcodeIndex())
    return max(c.BuiltinCode(), c.DeprecatedBuiltinCode())


ops = [graph.Operators(i) for i in range(graph.OperatorsLength())]
# 重みは 16bit で入っていて、使う前に DEQUANTIZE で 32bit に広げられている
half = {op.Outputs(0): op.Inputs(0) for op in ops if code(op) == BO.DEQUANTIZE}


def data(tensor):
    return model.Buffers(graph.Tensors(half[tensor]).Buffer()).DataAsNumpy().tobytes()


out = b''
for op in ops:
    if code(op) in (BO.CONV_2D, BO.DEPTHWISE_CONV_2D):
        out += data(op.Inputs(1)) + data(op.Inputs(2))
open(dst, 'wb').write(out)
print(len(out) // 2, 'weights')
