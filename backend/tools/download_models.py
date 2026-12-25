# -*- coding: utf-8 -*-
"""下载 SAM 分割模型 与 CLIP 特征模型 权重到本地 model_cache 目录。"""
import os

HF_MIRROR = "https://hf-mirror.com"
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_cache")

os.environ["HF_ENDPOINT"] = HF_MIRROR
os.environ["HF_HOME"] = CACHE_DIR
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

print("HF_ENDPOINT =", HF_MIRROR)
print("HF_HOME     =", CACHE_DIR)
print("开始下载模型，首次下载体积较大，请耐心等待...\n")

from transformers import (
    SamModel, SamProcessor,
    CLIPModel, CLIPProcessor,
)

print("[1/4] 下载 SAM 处理器 facebook/sam-vit-base ...")
sam_processor = SamProcessor.from_pretrained("facebook/sam-vit-base")
print("      OK")

print("[2/4] 下载 SAM 模型 facebook/sam-vit-base ...")
sam_model = SamModel.from_pretrained("facebook/sam-vit-base")
print("      OK")

print("[3/4] 下载 CLIP 处理器 openai/clip-vit-base-patch32 ...")
clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
print("      OK")

print("[4/4] 下载 CLIP 模型 openai/clip-vit-base-patch32 ...")
clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
print("      OK")

print("\nALL_MODELS_DOWNLOADED_OK")
