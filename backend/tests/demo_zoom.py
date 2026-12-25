# -*- coding: utf-8 -*-
import base64, io, os
import cv2, numpy as np, requests
from PIL import Image

IMG = "版画训练图2.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

bgr = cv2.cvtColor(np.array(Image.open(IMG).convert("RGB")), cv2.COLOR_RGB2BGR)
h, w = bgr.shape[:2]
scale = 800 / max(h, w)
small = cv2.resize(bgr, (int(w*scale), int(h*scale)), interpolation=cv2.INTER_AREA)
hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
ms = [cv2.inRange(hsv,(0,80,100),(10,255,255)),cv2.inRange(hsv,(170,80,100),(180,255,255)),
      cv2.inRange(hsv,(20,100,110),(35,255,255)),cv2.inRange(hsv,(95,80,90),(125,255,255)),
      cv2.inRange(hsv,(40,60,60),(85,255,200)),cv2.inRange(hsv,(125,80,80),(160,255,255))]
mask = sum(ms)
n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
cands = []
for i in range(1, n):
    area = stats[i, cv2.CC_STAT_AREA]
    x0,y0,bw,bh = (stats[i,k] for k in (cv2.CC_STAT_LEFT,cv2.CC_STAT_TOP,cv2.CC_STAT_WIDTH,cv2.CC_STAT_HEIGHT))
    if area < 250: continue
    cx, cy = int((x0+bw//2)/scale), int((y0+bh//2)/scale)
    cands.append((area,cx,cy))
cands.sort(reverse=True)
print("彩色对象数:", len(cands))

def seg_crop(cx, cy, half=260):
    x0,y0 = max(0,cx-half), max(0,cy-half)
    x1,y1 = min(w,cx+half), min(h,cy+half)
    crop = Image.open(IMG).convert("RGB").crop((x0,y0,x1,y1))
    buf = io.BytesIO(); crop.save(buf,"JPEG",quality=95)
    px,py = cx-x0, cy-y0
    r = requests.post("http://127.0.0.1:8000/segment_by_point",
        files={"file":("crop.jpg",buf.getvalue(),"image/jpeg")},
        data={"x":str(px),"y":str(py)}, timeout=180)
    if r.status_code != 200: return None, f"HTTP {r.status_code}"
    j = r.json()
    cut = Image.open(io.BytesIO(base64.b64decode(j["png_base64"]))).convert("RGBA")
    alpha = np.array(cut)[:,:,3]
    return (cut, 100*(alpha>0).mean(), j.get("mask_score",0))

idx = 0
for area,cx,cy in cands[:5]:
    res = seg_crop(cx,cy)
    if res[0] is None:
        print(f"  ({cx},{cy}) {res[1]}"); continue
    cut, ratio, mscore = res
    idx += 1
    p = os.path.join(OUT, f"zoom_obj_{idx}.png")
    cut.save(p)
    print(f"  ({cx},{cy}) mask={round(mscore,3)} 前景={ratio:.1f}% 保存=zoom_obj_{idx}.png")
