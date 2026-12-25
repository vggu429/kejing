# 刻镜新生 — 綦江版画非遗纹样数字溯源与共创平台

> 功能：版画纹样 AI 提取、非遗纹样数字溯源与版权存证、纹样共创与文创展示、传承人与知识库、知识闯关。

## 一、目录结构

```
刻镜新生-项目源码归档/
├── backend/                 后端源码（FastAPI）
│   ├── app.py               主程序：纹样提取 + 版权溯源 + 用户认证
│   ├── install_deps.bat     依赖安装脚本（Windows）
│   ├── wensu_lib.json       纹样指纹库（JSON 持久化，运行数据）
│   ├── tests/               测试 / 调试脚本
│   ├── tools/               模型下载与校验工具
│   ├── assets/              辅助素材（样例图、截图）
│   └── README.md            后端补充说明
├── frontend/                前端源码（纯静态 SPA，原生 HTML/CSS/JS）
│   ├── index.html           入口页面
│   ├── css/                 样式表
│   ├── js/                  路由、页面模块、工具库（含本地 model-viewer）
│   ├── data/                知识库与文案素材
│   └── images/              站点图片、3D 模型（.glb）
├── sql/                     数据库脚本
│   ├── schema.sql          SQLite 建表脚本
│   └── wensu_users.db       用户账号库（演示账号备份）
└── README.md                本运行说明
```

## 二、技术栈

- **后端**：Python 3.10+、FastAPI、Uvicorn、Transformers（SAM 点提示分割 + CLIP 视觉特征）、OpenCV、Pillow、NumPy、SQLite
- **前端**：原生 HTML / CSS / JavaScript（ES Module），Hash 路由，model-viewer 本地托管，无前端构建步骤
- **存储**：用户账号存 SQLite；纹样指纹库存 JSON 文件，不入库

## 三、环境要求

- Python 3.10+（建议使用独立 conda 环境，如 `sam_backend`）
- 依赖包：`torch`、`torchvision`、`transformers`、`opencv-python`、`pillow`、`numpy`、`fastapi`、`uvicorn`、`python-multipart`（附带 `ftfy`、`regex`、`tqdm`）
- AI 模型权重：`facebook/sam-vit-base`（分割）、`openai/clip-vit-base-patch32`（特征），离线缓存在 `backend/model_cache/`（体积约 2GB，**未随本归档打包**）

## 四、快速启动

### 1. 启动后端（端口 8000）

```cmd
cd backend
pip install fastapi uvicorn python-multipart opencv-python pillow numpy torch torchvision transformers ftfy regex tqdm
uvicorn app:app --host 127.0.0.1 --port 8000
```

- 模型首次运行需联网下载到 `model_cache/`，之后强制离线加载（`HF_HUB_OFFLINE=1`）；也可从已有模型缓存目录拷贝 `model_cache/`。
- 数据库初始化：将 `sql/wensu_users.db` 复制到 `backend/` 目录即可沿用演示账号；若不复制，后端首次启动会自动创建空的 `users` 表。
- 健康检查：浏览器或接口工具访问 `http://127.0.0.1:8000/health`，返回 `status: ok` 即后端就绪。

### 2. 启动前端（端口 8080）

前端为 ES Module 静态站点，不能直接双击 `index.html` 打开，需用本地静态服务器：

```cmd
cd frontend
python -m http.server 8080
```

浏览器访问 `http://127.0.0.1:8080`。前端接口地址已写死为 `http://127.0.0.1:8000`，**需先启动后端**，否则登录、纹样提取、溯源等功能不可用。

## 五、后端接口清单

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| GET | `/health` | 健康检查，返回设备与模型加载状态 |
| POST | `/segment_by_point` | 点选分割：上传原图 + 像素坐标，返回透明纹样 PNG + CLIP 指纹 |
| POST | `/extract_pattern` | 单纹样素材自动去背景，返回透明 PNG + 指纹 + 主色 |
| GET | `/trace/lib` | 查看纹样指纹库概况 |
| POST | `/trace/register` | 登记纹样指纹入库（版权存证） |
| POST | `/trace/compare` | 版权溯源：上传图片与指纹库余弦比对，返回 Top N 相似结果 |
| POST | `/trace/delete` | 删除指纹库中的一条登记 |
| POST | `/trace/clear` | 清空指纹库 |
| POST | `/auth/register` | 用户注册（用户名 ≥3 位，密码 ≥6 位） |
| POST | `/auth/login` | 用户登录，返回 token |
| GET | `/auth/me` | 按 token 查询当前用户 |
| POST | `/auth/logout` | 退出登录 |

溯源相似度判定：`score ≥ 0.95` 高度同源（high）；`≥ 0.85` 疑似关联（medium）；`< 0.85` 无关（low）。

## 六、数据文件说明

- **`sql/wensu_users.db`**：用户账号库，表 `users` 字段为 `id`、`username`、`password_hash`、`salt`、`nickname`、`created_at`；`password_hash` 为 SHA-256(盐值 + 密码)，库内含演示账号。
- **`backend/wensu_lib.json`**：纹样指纹库，每条记录含 `id`、`feature`（512 维特征向量）、`source`、`note`、`thumb`、`ts`。
- **`backend/model_cache/`**：SAM + CLIP 模型权重，体积大未打包，需自行下载，或从已有模型缓存目录拷贝。

## 七、归档说明

- 本归档仅整理可运行源码与数据库脚本；以下内容**未打包**：模型权重 `model_cache/`、`__pycache__`、`.git` 版本记录、IDE 配置 `.trae/`。
- 比赛支撑材料（路演 PPT、演示视频、网站截图、小程序原型、版画训练图）保留在原项目目录，未并入源码归档。
