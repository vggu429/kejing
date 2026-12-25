# -*- coding: utf-8 -*-
"""验证 SAM 与 CLIP 模型能否从本地缓存加载。"""
import os

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_cache")
os.environ["HF_HOME"] = CACHE
os.environ["HF_HUB_OFFLINE"] = "1"          # 只读缓存，不联网
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from transformers import SamModel, SamProcessor, CLIPModel, CLIPProcessor

print("[1/2] 加载 SAM ...")
sam_model = SamModel.from_pretrained("facebook/sam-vit-base")
sam_processor = SamProcessor.from_pretrained("facebook/sam-vit-base")
print("      SAM OK, params =", sum(p.numel() for p in sam_model.parameters()) // 1_000_000, "M")

print("[2/2] 加载 CLIP (force bin, offline) ...")
clip_model = CLIPModel.from_pretrained(
    "openai/clip-vit-base-patch32", use_safetensors=False
)
clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
print("      CLIP OK, params =", sum(p.numel() for p in clip_model.parameters()) // 1_000_000, "M")

print("\nALL_MODELS_VERIFIED_OK")
