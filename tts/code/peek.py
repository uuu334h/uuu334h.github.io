import sys, mmap
def var(b, i):
    r = s = 0
    while True:
        c = b[i]; i += 1; r |= (c & 127) << s; s += 7
        if c < 128: return r, i
def fields(b, i, e):
    while i < e:
        k, i = var(b, i); f, t = k >> 3, k & 7
        if t == 2: n, i = var(b, i); yield f, i, i + n; i += n
        elif t == 0: v, i = var(b, i); yield f, v, None
        elif t == 5: yield f, i, i + 4; i += 4
        elif t == 1: yield f, i, i + 8; i += 8
def nodes(path):
    f = open(path, 'rb'); b = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ); N = []; outs = []
    for k, i, e in fields(b, 0, len(b)):
        if k == 7:
            for k2, i2, e2 in fields(b, i, e):
                if k2 == 1:
                    d = {1: [], 2: [], 4: ['']}
                    for k3, i3, e3 in fields(b, i2, e2):
                        if k3 in (1, 2, 4) and e3: d[k3] = (d[k3] if k3 != 4 else []) + [bytes(b[i3:e3]).decode()]
                    N.append((d[4][0], d[1], d[2]))
                if k2 == 12: outs.append(bytes(b[i2:e2])[:60])
    return N, outs
if __name__ == '__main__':
    N, o = nodes(sys.argv[1]); print(len(N), o)
    for x in N[-14:]: print(x)
