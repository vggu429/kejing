# -*- coding: utf-8 -*-
"""调试 SAM 输出张量形状。"""
import os
import torch
from PIL import Image

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_cache")
os.environ["HF_HOME"] = CACHE
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from transformers import SamModel, SamProcessor

sam = SamModel.from_pretrained("facebook/sam-vit-base").eval()
proc = SamProcessor.from_pretrained("facebook/sam-vit-base")

img = Image.open("一袭华服.png").convert("RGB")  # TODO: 替换为本地测试图片路径
w, h = img.size
x, y = w // 2, h // 2

inputs = proc(img, input_points=[[[x, y]]], return_tensors="pt")
with torch.no_grad():
    out = sam(**inputs)

for k, v in out.items():
    if isinstance(v, torch.Tensor):
        print(f"{k}: shape={tuple(v.shape)} dtype={v.dtype}")
    else:
        print(f"{k}: {type(v)}")
