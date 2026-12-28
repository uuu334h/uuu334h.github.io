import sys, time; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from hear import *
s = ort.InferenceSession(W + '/tts/asr/deep.onnx', providers=['CPUExecutionProvider']); print([(o.name, o.shape) for o in s.get_outputs()])
x = load(W + '/tts/test/a/ru_f1_0.wav'); f = feats(x)[None]; t = time.time(); r = s.run(None, {'features': f, 'feature_lengths': np.array([f.shape[2]], np.int64)}); print([q.shape for q in r], round(time.time() - t, 2))
