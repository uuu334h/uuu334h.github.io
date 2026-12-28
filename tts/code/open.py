import sys, shutil; src, dst = sys.argv[1:3]
def ln(n):
    o = b''
    while True:
        o += bytes([n & 127 | (128 if n > 127 else 0)]); n >>= 7
        if not n: return o
f = lambda k, b: bytes([k << 3 | 2]) + ln(len(b)) + b
g = b''.join(f(12, f(1, f'/encoder/layers.{k}/norm_out/LayerNormalization_output_0'.encode())) for k in (4, 7, 10, 15))
shutil.copy(src, dst); open(dst, 'ab').write(f(7, g))
