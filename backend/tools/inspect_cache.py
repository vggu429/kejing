# -*- coding: utf-8 -*-
"""检查 model_cache 结构，定位 SAM 与 CLIP 的目录路径。"""
import os

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_cache")

def walk(path):
    for root, dirs, files in os.walk(path):
        for f in files:
            yield os.path.join(root, f)

print("CACHE_ROOT:", CACHE)
print("=" * 60)

# 找出包含 model.safetensors 或 tokenizer.json 的目录
clip_dirs = set()
sam_dirs = set()
for fp in walk(CACHE):
    name = os.path.basename(fp).lower()
    if name in ("model.safetensors", "tokenizer.json"):
        d = os.path.dirname(fp)
        if name == "tokenizer.json":
            clip_dirs.add(d)
        if name == "model.safetensors":
            # 判断是否完整（>100MB 为 SAM，小为 CLIP 占位）
            sz = os.path.getsize(fp)
            if sz > 100 * 1024 * 1024:
                sam_dirs.add(d)
            else:
                clip_dirs.add(d)

print("SAM_DIRS:", list(sam_dirs))
print("CLIP_DIRS:", list(clip_dirs))
print("=" * 60)

for d in sorted(clip_dirs):
    print("\nCLIP DIR:", d)
    for fp in sorted(os.listdir(d)):
        full = os.path.join(d, fp)
        print("   ", fp, round(os.path.getsize(full) / 1048576, 2), "MB")
