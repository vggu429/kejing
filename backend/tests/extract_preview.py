# -*- coding: utf-8 -*-
"""装饰纹样智能提取 v2：训练图4 + 形态学闭运算填补断裂。"""
import os
import cv2
import numpy as np
from PIL import Image

IMG = "版画训练图4.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

img = cv2.cvtColor(np.array(Image.open(IMG).convert("RGB")), cv2.COLOR_RGB2BGR)
h, w = img.shape[:2]

scale = 700 / max(h, w)
small = cv2.resize(img, (int(w*scale), int(h*scale)), interpolation=cv2.INTER_AREA)
sh, sw = small.shape[:2]
Z = small.reshape(-1,3).astype(np.float32)
criteria = (cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
compact, labels, centers = cv2.kmeans(Z, 6, None, criteria, 10, cv2.KMEANS_PP_CENTERS)
label_img = labels.reshape(sh, sw)
counts = np.bincount(label_img.ravel())
bg = int(np.argmax(counts))
print("聚类中心占比:", ["%.1f%%"%(counts[i]/counts.sum()*100) for i in range(6)], "背景=",bg)

kernel = np.ones((5,5),np.uint8)
patches = []
for c in range(6):
    if c == bg: continue
    m = (label_img==c).astype(np.uint8)*255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, kernel)
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    for i in range(1, n):
        area = stats[i, cv2.CC_STAT_AREA]
        x0,y0,bw,bh = (stats[i,k] for k in (cv2.CC_STAT_LEFT,cv2.CC_STAT_TOP,cv2.CC_STAT_WIDTH,cv2.CC_STAT_HEIGHT))
        if area < 250 or area > 25000: continue
        ratio = bw/max(1,bh)
        if ratio < 0.22 or ratio > 4.5: continue
        ox,oy,ow,oh = int(x0/scale),int(y0/scale),int(bw/scale),int(bh/scale)
        mm = (lbl==i).astype(np.uint8)*255
        mm = cv2.resize(mm,(ow,oh),interpolation=cv2.INTER_NEAREST)
        region = img[oy:oy+oh, ox:ox+ow]
        rgba = np.dstack([region,mm])
        patches.append((area, rgba))

patches.sort(key=lambda x:x[0], reverse=True)
top = patches[:20]
print(f"候选纹样: {len(patches)} -> top {len(top)}")
for i,(area,rgba) in enumerate(top):
    Image.fromarray(rgba,"RGBA").save(os.path.join(OUT, f"v2_pat_{i+1}.png"))

cell = 180; cols, rows = 4, 5
canvas = Image.new("RGBA",(cols*cell,rows*cell),(245,243,232,255))
for i,(area,rgba) in enumerate(top):
    im = Image.fromarray(rgba,"RGBA"); im.thumbnail((cell-12,cell-12))
    r,c = divmod(i,cols); canvas.paste(im,(c*cell+6,r*cell+6),im)
pv = os.path.join(OUT,"纹样预览_v2.png")
canvas.convert("RGB").save(pv)
print("预览:", pv, canvas.size)
