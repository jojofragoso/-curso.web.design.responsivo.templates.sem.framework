"""Detector YOLOv8-seg (ONNX, saída crua da cabeça) em CPU: pessoas e carros com máscara."""
import numpy as np, cv2, onnxruntime as ort, os
MODEL = os.path.expanduser(os.environ.get("YOLO_SEG", "~/models/yolov8m-seg.onnx"))
KEEP = {0: "person", 2: "car", 3: "car", 5: "car", 7: "car", 4: "car", 8: "car"}

class Det:
    def __init__(self):
        o = ort.SessionOptions(); o.intra_op_num_threads = os.cpu_count()
        self.s = ort.InferenceSession(MODEL, o)
        self.names = [x.name for x in self.s.get_outputs()]
    def __call__(self, bgr, conf=0.3):
        H, W = bgr.shape[:2]; k = 640 / max(H, W); nw, nh = round(W * k), round(H * k)
        py, px = (640 - nh) // 2, (640 - nw) // 2
        pad = np.full((640, 640, 3), 114, np.uint8); pad[py:py + nh, px:px + nw] = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_AREA)
        out = dict(zip(self.names, self.s.run(None, {"images": pad[:, :, ::-1].transpose(2, 0, 1)[None].astype(np.float32) / 255})))
        boxes, scores, cls, coefs = [], [], [], []
        for i, st in enumerate((8, 16, 32)):
            b = out[f"/model.22/cv2.{i}/cv2.{i}.2/Conv_output_0"][0]; c = out[f"/model.22/cv3.{i}/cv3.{i}.2/Conv_output_0"][0]
            m = out[f"/model.22/cv4.{i}/cv4.{i}.2/Conv_output_0"][0]; g = b.shape[1]
            c = 1 / (1 + np.exp(-c[list(KEEP)]))                       # só pessoa e carro
            best = c.max(0); yy, xx = np.nonzero(best > conf)
            if not len(yy): continue
            d = b[:, yy, xx].reshape(4, 16, -1); d = np.exp(d - d.max(1, keepdims=True)); d /= d.sum(1, keepdims=True)
            dist = (d * np.arange(16)[None, :, None]).sum(1)            # l t r b
            cxp, cyp = (xx + 0.5), (yy + 0.5)
            boxes.append(np.stack([cxp - dist[0], cyp - dist[1], cxp + dist[2], cyp + dist[3]], 1) * st)
            scores.append(best[yy, xx]); cls.append(np.array(list(KEEP))[c[:, yy, xx].argmax(0)]); coefs.append(m[:, yy, xx].T)
        if not boxes: return []
        boxes, scores, cls, coefs = map(np.concatenate, (boxes, scores, cls, coefs))
        keep = cv2.dnn.NMSBoxes([[float(a), float(b_), float(c_ - a), float(d_ - b_)] for a, b_, c_, d_ in boxes], scores.tolist(), conf, 0.5)
        keep = np.array(keep).reshape(-1)
        proto = out["output1"][0]
        res = []
        for j in keep:
            x0, y0, x1, y1 = boxes[j]
            mk = 1 / (1 + np.exp(-(coefs[j] @ proto.reshape(32, -1)).reshape(160, 160)))
            mk = cv2.resize(mk, (640, 640), interpolation=cv2.INTER_LINEAR)
            box = np.array([(x0 - px) / k, (y0 - py) / k, (x1 - px) / k, (y1 - py) / k]).clip([0, 0, 0, 0], [W, H, W, H])
            mk = cv2.resize(mk[py:py + nh, px:px + nw], (W, H), interpolation=cv2.INTER_LINEAR)
            bm = np.zeros_like(mk); xa, ya, xb, yb = box.astype(int); bm[ya:yb, xa:xb] = 1
            res.append({"cls": KEEP[int(cls[j])], "score": float(scores[j]), "box": box, "mask": mk * bm})
        return res
