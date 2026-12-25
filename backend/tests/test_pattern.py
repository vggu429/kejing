# -*- coding: utf-8 -*-
"""单纹样去背景 v3：floodfill 标记真实背景，前景=剩余非背景色图案。"""
import os, cv2, numpy as np
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__))

def extract_single(img_bgr, thresh=45):
    h2,w2=img_bgr.shape[:2]
    corners=np.vstack([img_bgr[:8,:8].reshape(-1,3),img_bgr[:8,-8:].reshape(-1,3),
                       img_bgr[-8:,:8].reshape(-1,3),img_bgr[-8:,-8:].reshape(-1,3)])
    bg=np.median(corners,axis=0)
    dist=np.sqrt(((img_bgr.astype(np.float32)-bg)**2).sum(axis=2))
    bg_cand=(dist<thresh)                          # 背景色候选
    work=bg_cand.astype(np.uint8)*255              # 背景候选=255, 前景=0
    M=np.zeros((h2+2,w2+2),np.uint8)
    for pt in [(0,0),(w2-1,0),(0,h2-1),(w2-1,h2-1)]:
        if work[pt[1],pt[0]]==255:
            cv2.floodFill(work, M, pt, 128)        # 连边缘背景->128
    fg=(work==0).astype(np.uint8)                  # 前景图案=非背景色
    # 去小噪声，取最大连通域
    n,lbl,stats,_=cv2.connectedComponentsWithStats(fg,connectivity=8)
    if n>1:
        big=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA])); fg=(lbl==big).astype(np.uint8)
    return fg, bg

# 用之前构造的花测试图
img=cv2.cvtColor(np.array(Image.open(os.path.join(OUT,"t_in.png")).convert("RGB")),cv2.COLOR_RGB2BGR)
fg,bg=extract_single(img)
alpha=cv2.GaussianBlur(fg*255,(3,3),0)
rgba=np.dstack([img,alpha]); Image.fromarray(rgba,"RGBA").save(os.path.join(OUT,"t_out.png"))
print("背景色(BGR):",bg.astype(int),"前景占比 %.1f%% 输出 t_out.png" % ((fg>0).mean()*100))
