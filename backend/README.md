# 后端说明

FastAPI 后端：版画纹样 AI 提取、版权溯源（指纹库）、用户认证。

## 运行方式

模型缓存（`model_cache/`，约 2GB）不随源码打包；首次运行自动下载到本目录 `model_cache/`，之后离线加载（`HF_HUB_OFFLINE=1`）。

启动后端：

```cmd
cd backend
pip install fastapi uvicorn python-multipart opencv-python pillow numpy torch torchvision transformers
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

用户账号库位于归档根目录 `sql/wensu_users.db`，首次运行前可复制到本目录；若不复制，后端会自动创建空的 `users` 表。

## 本目录包含

- `app.py` — FastAPI 主程序（纹样提取 + 版权溯源 + 用户认证）
- `wensu_lib.json` — 纹样指纹库（JSON 持久化，运行数据）
- `assets/` `tools/` `tests/` — 辅助素材、工具脚本与测试脚本

## 不包含

- `model_cache/` — SAM + CLIP 模型权重（体积大，未打包）
- `weights/` `__pycache__/`
