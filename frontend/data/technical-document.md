# 綦彩版韵 · 技术文档

> 重庆非遗綦江农民版画数字体验平台 · 系统架构与开发说明
>
> 版本: v1.0  ·  适用范围: 全站 23 路由 / 10 核心模块
>  最后更新: 2026-08-25

---

## 目录

1. [系统架构](#1-系统架构)
2. [核心模块说明](#2-核心模块说明)
3. [API 文档](#3-api-文档)
4. [前端组件规范](#4-前端组件规范)
5. [关键业务流程图](#5-关键业务流程图)
6. [已知限制与优化建议](#6-已知限制与优化建议)
7. [部署流程与环境要求](#7-部署流程与环境要求)

---

## 1. 系统架构

### 1.1 整体架构

綦彩版韵是一套纯前端 **Hash 路由 SPA**,采用 **ES Modules + 原生 DOM API** 构建,无外部框架依赖(除 3D 展厅的 `model-viewer` Web Component)。

```mermaid
graph TB
  subgraph Browser["浏览器运行时"]
    IndexHTML["index.html<br/>入口 HTML"]
    MainJS["js/main.js<br/>应用引导"]
    Router["js/router.js<br/>Hash 路由"]
    Shell["js/shell.js<br/>外壳/导航"]
    I18n["js/i18n.js<br/>双语文案"]
    UI["js/ui.js<br/>UI 工具"]
    Store["js/store.js<br/>本地存档"]
    Data["js/data.js<br/>静态数据"]
    Knowledge["js/knowledge.js<br/>知识库检索"]
    Pages["js/pages/*.js<br/>23 个页面模块"]
  end

  subgraph Persistent["持久层"]
    LS1["localStorage<br/>qcy_archive_v1"]
    LS2["localStorage<br/>qcy_lang"]
    LS3["localStorage<br/>qicai_custom_orders"]
    LS4["localStorage<br/>qicai_custom_edit"]
  end

  subgraph External["外部资源"]
    Fonts["Google Fonts<br/>Noto Serif/Sans SC"]
    MV["@google/model-viewer<br/>unpkg CDN"]
    IMGAPI["Trae 图片生成 API<br/>动态产图"]
  end

  IndexHTML --> MainJS
  MainJS --> Router
  MainJS --> Shell
  MainJS --> I18n
  Router -->|懒加载| Pages
  Pages --> UI
  Pages --> Store
  Pages --> Data
  Pages --> Knowledge
  Store <--> LS1
  I18n <--> LS2
  Pages <--> LS3
  Pages <--> LS4
  IndexHTML --> Fonts
  IndexHTML --> MV
  Data --> IMGAPI
```

### 1.2 分层职责

| 层级 | 文件 | 职责 |
|------|------|------|
| 入口层 | [index.html](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/index.html) / [main.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/main.js) | HTML 骨架、路由注册、Splash 开场、boot 启动 |
| 路由层 | [router.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/router.js) | Hash 路径解析、参数提取、懒加载、错误边界、滚动复位 |
| 外壳层 | [shell.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/shell.js) | 头部导航、页脚、语言切换、购物车角标、声音开关 |
| 状态层 | [store.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/store.js) | localStorage 持久化、版本号校验、损坏隔离、订阅通知 |
| 工具层 | [ui.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/ui.js) / [i18n.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/i18n.js) | el/toast/modal/loader 等通用组件、双语字典与切换 |
| 数据层 | [data.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/data.js) / [knowledge.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/knowledge.js) | ARTWORKS/PRODUCTS/QUIZ_TRACKS 静态数据 + IMG() 动态产图、三层检索引擎 |
| 视图层 | [pages/*.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/pages) | 23 个路由对应的页面模块,各自维护 UI 与交互 |

### 1.3 关键设计决策

- **零构建系统**: 直接使用浏览器原生 ES Modules + `?v=N` 查询串做缓存破坏,无 Webpack/Vite 打包。优势是开发即所见、调试透明,代价是首屏需顺序加载多个模块。
- **懒加载路由**: `define(path, () => import("./pages/xxx.js?v=N"))` 形式,首屏只下载 home.js,其他模块按需加载。
- **沉浸式路由白名单**: `/admin/*`、`/gallery`、`/studio`、`/guide` 进入时隐藏 header/footer,由页面自管布局(见 [router.js#L37](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/router.js))。
- **状态版本化**: `STORAGE_KEY = "qcy_archive_v1"`,预留 `migrate(state)` 钩子,损坏数据自动重命名为 `qcy_archive_v1_broken_<ts>` 隔离。
- **AI 动态产图**: 所有图片资源经 `IMG(prompt, size)` 拼接 `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=...`,避免版权风险(项目硬约束)。
- **SVG 细线图标系统**: 全站禁用 emoji,所有图标在 [ui.js#L8-L21](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/ui.js) 集中导出。

### 1.4 路由表

| Hash 路径 | 模块文件 | 用途 |
|----------|----------|------|
| `#/` | `pages/home.js?v=8` | 首页数字博物馆 |
| `#/gallery` | `pages/gallery.js?v=4` | 数字展厅(沉浸式 3D) |
| `#/gallery/:id` | `pages/artwork.js?v=4` | 作品档案详情 |
| `#/studio` | `pages/studio.js?v=6` | 版画工坊(绘/刻/墨/印/成 5 步) |
| `#/heritage` | `pages/heritage.js?v=4` | 传承画像 |
| `#/quiz` | `pages/quiz.js?v=4` | 知识闯关赛道列表 |
| `#/quiz/:levelId` | `pages/quizArena.js?v=4` | 答题竞技场 |
| `#/quiz/certificates` | `pages/certificates.js?v=4` | 证书陈列 |
| `#/quiz/certificate/:id` | `pages/certificate.js?v=4` | 单张证书 |
| `#/guide` | `pages/guide.js?v=6` | 数字人导览(沉浸式 + TTS) |
| `#/shop` | `pages/shop.js?v=8` | 文创商城 |
| `#/shop/:id` | `pages/product.js?v=4` | 商品详情 |
| `#/shop/cart` | `pages/cart.js?v=4` | 购物车 |
| `#/shop/checkout` | `pages/checkout.js?v=4` | 结算 |
| `#/shop/success/:orderId` | `pages/orderSuccess.js?v=4` | 下单成功 |
| `#/customize` | `pages/customize.js?v=9` | 版画定制三步流程 |
| `#/account` | `pages/account.js?v=8` | 我的版画空间 |
| `#/support` | `pages/support.js?v=4` | 帮助与反馈 |
| `#/privacy` / `#/terms` | `pages/legal.js?v=4` | 法律页面 |
| `#/admin` / `#/admin/*` | `pages/admin.js?v=4` | 管理后台 |

---

## 2. 核心模块说明

### 2.1 `main.js` — 应用入口

**职责**: 注册路由、构建外壳、初始化 Splash 开场动画。

**核心导出**: 无 (副作用模块,顶部立即执行)。

**关键 API**:

- `boot()` — 启动函数,在 `DOMContentLoaded` 后调用,内部依次构建 Header/Footer、初始化 Router、订阅 `i18n.onChange`。
- `SplashManager` — 开场动画控制器,仅在首页触发,支持 4 阶段动画序列(小字淡出 → 大字消散 → 墨色遮罩消散 → 主页浮现),总时长约 2.8s。

**事件订阅**:
- `i18n.onChange(() => { buildHeader(); buildFooter(); refreshI18n(); })` — 语言切换时重渲染外壳。

### 2.2 `router.js` — Hash 路由

**导出**:
- `define(path, loader)` — 注册路由,`loader` 返回动态 `import()` Promise。
- `initRouter(mainEl)` — 绑定 `hashchange` + `i18n.onChange`,首次调用 `render()`。
- `navigate(path)` — 编程式跳转,等价于修改 `location.hash`。
- `updateActiveNav()` — 根据 `location.hash` 同步 `[data-nav]` 激活态。

**匹配算法** (`match` 函数):
- 路径按 `/` 切段,长度必须一致;
- 形如 `:id` 的段视为参数,提取到 `params`;
- 普通段必须严格相等;
- 支持 `/admin/*` 通配(在 `define` 中作为独立路由注册)。

**生命周期**:
1. 解析 hash → 清洗查询参数 → 决定外壳显隐;
2. 调用 `currentCleanup()` 清理上一页(Node 节点 `_cleanup` 方法或返回的函数);
3. `clear(mainEl)` 清空容器,`scrollTo(0, 0)`;
4. 渲染 `loader()` 加载态;
5. `await best.loader()` 拿到模块 → `await mod.default(params, mainEl)`;
6. 若返回 `Node`,append 到 main 并读取 `_cleanup`;若返回 `function`,作为 cleanup;
7. 错误时渲染 `renderError(e)` 兜底卡片;
8. 30ms 后调用 `revealAll(mainEl)` 触发入场动效。

### 2.3 `store.js` — 本地存档管理

**Storage Key**: `qcy_archive_v1`(版本 1,带 `migrate()` 钩子)。

**State Schema** (DEFAULT_STATE):

```javascript
{
  version: 1,
  profile: { nickname: "", avatar: "版", avatarColor: "#8B0000" },
  works: [],          // {id, score, grade, comment, dataUrl, createdAt}
  certificates: [],  // {id, trackId, trackName, score, accuracy, level, date, certNo}
  quizProgress: {},  // {trackId: {index, correct, finished}}
  quizStats: { challenges: 0, wrongIds: [], best: {} },
  favorites: { artworks: [], shop: [], knowledge: [] },
  cart: [],           // {id, qty}
  orders: [],         // {id, items, total, name, phone, address, pay, createdAt}
  buyNow: null,       // {id, name, price, qty, img}
  knowledgeCards: [], // {id, q, a, sources, createdAt}
  feedbacks: [],      // {id, type, content, createdAt}
  browseHistory: [],  // {type, id, name, at} 最多 30 条
}
```

**公开 API** 见 [§3.1](#31-storejs-状态管理-api)。

**容错策略**:
- `validate(state)` — 字段存在性补齐,缺失字段用默认值填入;
- 损坏数据(无法 `JSON.parse` 或非对象)→ 重命名为 `qcy_archive_v1_broken_<ts>`,启用空白状态;
- 发布订阅模式: `listeners = new Set()`,`emit()` 在每次 persist 后通知。

### 2.4 `ui.js` — 共享 UI 工具

**图标常量** (SVG 字符串,禁止 emoji):
- `ICON_CART` / `ICON_STAR` / `ICON_STAR_FILLED`
- `ICON_HEART` / `ICON_HEART_FILLED`
- `ICON_CLOSE` / `ICON_SEARCH`

**核心函数**:

| 函数 | 签名 | 用途 |
|------|------|------|
| `el(tag, props, children)` | `(str, obj, str\|Node\|Array) → Node` | 受控 createElement,支持 `class/html/text/on*/dataset` |
| `clear(node)` | `(Node) → Node` | 清空子节点 |
| `toast(msg, type)` | `(str, str) → void` | 顶部右侧提示条,2.6s 后渐隐 |
| `modal({title,body,footer,onClose,size})` | `(obj) → {close, el}` | 模态框,自动锁定背景(`inert`),Esc 关闭,点击遮罩关闭 |
| `loader(text)` | `(str) → Node` | 加载态 spinner |
| `emptyState(text, ico)` | `(str, str) → Node` | 空状态 |
| `reveal(node)` / `revealAll(container)` | `(Node) → Node` | 入场动效,基于 `IntersectionObserver` (threshold 0.12) |
| `img(src, alt, cls)` | `(str,str,str) → Node` | 带 lazy/async 的 img |
| `formatDate(ts)` | `(num) → str` | 格式化 YYYY-MM-DD |
| `esc(s)` | `(str) → str` | HTML 转义 |

### 2.5 `i18n.js` — 国际化

**轻量实现,无依赖**。维护 `currentLang`(zh / en),语言字典 `I18N.zh` / `I18N.en`。

**Storage Key**: `qcy_lang`。

**API**:
- `i18n.t(key, vars)` — 字典查找,支持 `{name}` 变量替换,缺失 key 返回 key 本身;
- `i18n.lang` getter/setter — setter 持久化并通知 listeners;
- `i18n.toggle()` — 切 zh ↔ en;
- `i18n.onChange(fn) → unsubFn` — 订阅语言变化。

**HTML 标记约定**: 元素加 `data-i18n="key"` 属性,`refreshI18n()` 批量更新文本。

### 2.6 `data.js` — 静态数据源

**导出常量**:
- `IMG(prompt, size)` — 拼接 AI 产图 URL,`size ∈ {square_hd, square, portrait_4_3, portrait_16_9, landscape_4_3, landscape_16_9}`;
- `VEINS` — 版画五脉分类 `{id, name, en, desc, icon}`;
- `ARTWORKS` — 馆藏作品数组,字段 `{id, title, year, category, material, size, technique, artist, background, pattern, culture, source, img}`;
- `HERITAGE_FIGURES` — 传承人画像;
- `QUIZ_TRACKS` — 答题赛道,字段 `{id, name, level, questions:[{id, q, options, answer, explain}]}`;
- `PRODUCTS` — 商城商品,字段 `{id, name, price, category, img, desc, stock}`。

### 2.7 `knowledge.js` — 知识库与三层检索引擎

**数据**: 15 个 `KnowledgeItem` 条目,字段 `{id, category, keywords[], questions[], poeticOpening, facts[], source}`。

**三层检索**:

1. **第一层 硬匹配**: `PRESET_MATCH` Map,用户输入小写 trim 后与 `item.questions` 完全相等 → confidence = 1,直接返回;
2. **第二层 智能评分**: `calculateRelevance(question, item)` 累加分数:
   - questions 完全匹配 +15 / 包含匹配(≥4 字) +10
   - keywords 精确匹配 +7 / 次
   - 分词模糊匹配 +2 / 次
   - category 包含 +1
3. **置信度**: `confidence = min(best.score / 20, 1)`, `< 0.3` 触发兜底。

**回答组装** (`composeKnowledgeAnswer`):
- 输入过短(<3 字,去标点后) → 返回 `请再多说一点,彩彩才能更好地帮你。`;
- 未命中或 confidence < 0.3 → 返回 `此问题出我所学,容我日后请教师父。` + 取 `allResults.slice(0,2)` 的 `questions[0]` 作为推荐问题;
- 命中 → 模板拼接: `[poeticOpening] + [facts...] + 彩彩 据[source]作答`;
- `boldTerms(text)` 算法: 按 `KEY_TERMS` 长度降序,每个术语仅加粗首次未标记出现,生成 `<strong>` HTML 片段;
- 推荐问题: 取次优匹配项的 `questions[0]`,不足则从知识库前几条补足到 2 条。

**严格约束**: 回答严禁 AI 改写,必须使用知识库原文;输出不得含 bullet、中间点、破折号、引号、星号、emoji。

### 2.8 `shell.js` — 应用外壳

**导出**:
- `buildHeader()` — 构造顶部导航:品牌印章、主导航(8 项 + `data-nav` + `data-i18n`)、语言切换按钮、购物车角标(`.cart-badge` 实时同步 `store.cartCount()`)、移动端汉堡菜单;
- `buildFooter()` — 页脚四列网格:品牌简介、快速导航、法律帮助、底部版权;
- `refreshI18n()` — 遍历 `[data-i18n]` 元素刷新文本,同步购物车角标。

**导航项**: 首页、数字展厅、版画工坊、传承画像、知识闯关、数字人导览、文创商城、我的版画空间、帮助与反馈。

### 2.9 页面模块概览

| 模块 | 核心功能 | 关键浏览器 API |
|------|---------|---------------|
| `home.js` | 首页数字博物馆:Hero、版画五脉、馆藏掠影、天工开物 | `model-viewer`、IntersectionObserver |
| `gallery.js` | 3D 沉浸式展厅:旋转/缩放/拖拽/全屏/自动播放 | `model-viewer`、pointer events |
| `studio.js` | 版画创作工坊五步:绘线稿 → 刻板 → 上墨 → 拓印 → 成品 | Canvas 2D、Web Audio(刀声/墨声) |
| `heritage.js` | 传承画像列表 + 详情 | IntersectionObserver |
| `quiz.js` / `quizArena.js` | 答题赛道列表 + 竞技场计分 | localStorage 进度 |
| `guide.js` | 数字人「彩彩」问答 + 语音播报 | Web Speech API(SpeechSynthesis) |
| `shop.js` / `product.js` | 商城网格 + 商品详情 + 收藏/加购 | store |
| `cart.js` / `checkout.js` | 购物车 + 结算表单 + 订单生成 | 表单校验、store.addOrder |
| `customize.js` | 版画定制三步:选品 → 编辑图层 → 确认订单 | Canvas 2D、pointer 拖拽/缩放/旋转 |
| `account.js` | 个人中心:作品/证书/订单/收藏/反馈 | store |
| `support.js` | 帮助与反馈表单 | store.addFeedback |

### 2.10 `guide.js` 语音播报子系统

**`SpeechMgr` 单例**(模块内 IIFE):
- 特性检测: `speechSynthesis in window && SpeechSynthesisUtterance in window`;
- 声音选择: 优先匹配 `/female|xiaoxiao|xiaoyi|xiaohan|xiaorou|tingting|yaoyao/i` 的中文女声;
- 引擎预热: 监听 `onvoiceschanged` + 短静默 utterance 解决首字符吞字问题;
- 状态机: `idle → speaking → paused → speaking → ended`;
- 控制: `play(text, {onStart, onEnd, onBoundary})` / `pause()` / `resume()` / `stop()` / `setVolume(v)`;
- 嘴型同步: `onBoundary` 回调驱动头部点头/眨眼动画(可选 morph targets)。

**回答展示规则**:
- 诗意开场单独段落,字号略大、字距加宽;
- 每个 fact 独立段落,段间空行;
- 关键术语加粗(来自 `boldTerms` HTML);
- 结尾 `彩彩 据[source]作答` 灰色小字;
- 语音播报文本只包含诗意开场 + facts,过滤 `<strong>` 标签、引用标记、emoji;
- 自动播报: 彩彩开始回答时触发;用户提交新问题时中断当前播报;
- 首次访问不自动播报推荐问题。

**语音控制条样式**(深墨 #2E241E 背景,8px 圆角,8px 12px padding):
- 播放/暂停按钮: 赭石 #B76E2E 圆形,18px 白色 SVG 图标;
- 停止按钮: 深褐 #7B4A2C 方形;
- 音量滑块: 默认 80%;
- 状态指示: 播放中脉冲赭石点,完成时静态麦克风图标。

### 2.11 `customize.js` 版画定制三步流程

**LocalStorage Keys**:
- `qicai_custom_orders` — 已下定制订单数组;
- `qicai_custom_edit` — 当前编辑订单 ID。

**Canvas 尺寸**: 720 × 720 (编辑画布 + 导出画布)。

**State 关键字段** (`state` 单例对象):
- `step` (1~3) / `maxUnlockedStep`
- `category` / `template` / `selectedArtwork` / `repeat` / `qty`
- `layers[]` — 图层数组,每层 `{id, dataUrl, x, y, w, h, scaleX, scaleY, rotation, zIndex}`
- `selectedLayerId` / `hoveredLayerId`
- `mode`: `idle | dragging | resizing | rotating`
- `dragOffset` / `resizeHandle` / `startScaleX/Y` / `startPos` / `startLayerX/Y` / `startDistance` / `startRotation`
- `loadedImages: Map` — 图片缓存
- `_layerRetryGuard` — 切模板时图层重建重试计数(防止无限重试)

**三步流程**:
1. **选品**: 选品类(冰箱贴/马克杯/帆布包等)→ 选模板 → 选作品(从 ARTWORKS);
2. **编辑图层**: 模板图为底,叠加作品图层,支持 8 方向缩放手柄 + 左上角金色旋转手柄 + 删除按钮;
3. **确认订单**: 生成 120×120 预览缩略图,填写数量,提交至 `qicai_custom_orders`。

**图层渲染**: `renderPreview(ctx, canvas, showUI)` 清空 ctx → 绘制模板 → 按 zIndex 升序绘制图层 → `showUI=true` 时叠加选中框/手柄/删除按钮。

**导出**: `exportComposite()` 创建 CORS 干净画布,临时切换 `templateImg` 到 `crossOrigin="anonymous"` 版本重绘,`toDataURL("image/png")` 输出。

**旋转算法**(用户拖拽金色手柄):
- mousedown: 用 `Math.atan2(pointer.y - cy, pointer.x - cx)` 记录 `startRotation`;
- mousemove: `delta = currentAngle - startRotation`,`layer.rotation = (startLayerRotation + delta) % 360`,归一化到 [0, 360)。

**120×120 缩略图**: `make120Thumb(srcDataUrl)` 创建 120×120 画布,米纸色 #FAF3E8 填充,按 `object-fit: cover` 模拟裁剪源图(根据宽高比裁出正方形中心区域)。

---

## 3. API 文档

> 本项目无后端服务,所有 API 均为前端模块导出函数。`store.*` 系列 mutate 状态并 emit 通知;`i18n.*` / `router.*` / `ui.*` 为纯工具函数。

### 3.1 `store.js` 状态管理 API

#### `store.state` (Getter)

**签名**: `store.state: State` (只读 getter)

**行为**: 首次访问时从 `localStorage.qcy_archive_v1` 加载并校验,失败则隔离损坏数据并重置默认;后续访问返回内存缓存。

**返回示例**:
```json
{
  "version": 1,
  "profile": { "nickname": "访客", "avatar": "版", "avatarColor": "#8B0000" },
  "works": [],
  "certificates": [],
  "quizProgress": {},
  "quizStats": { "challenges": 0, "wrongIds": [], "best": {} },
  "favorites": { "artworks": [], "shop": [], "knowledge": [] },
  "cart": [],
  "orders": [],
  "buyNow": null,
  "knowledgeCards": [],
  "feedbacks": [],
  "browseHistory": []
}
```

#### `store.setProfile(patch)`

**参数**: `patch: Partial<{nickname, avatar, avatarColor}>`

**返回**: `void`;持久化后 emit 通知 listeners。

**示例**: `store.setProfile({ nickname: "刀客" })`

#### `store.addWork(work)`

**参数**: `work: { id?: string, score: number, grade: string, comment: string, dataUrl: string }`

**行为**: 自动补 `id` (默认 `"w" + Date.now().toString(36)`) 和 `createdAt`,unshift 到 `works[]` 头部。

**返回**: 补全字段后的 work 对象。

#### `store.addCertificate(cert)`

**参数**: `cert: { trackId, trackName, score, accuracy, level }`

**行为**: 自动生成 `certNo`(`CERT-<base36>`)和 `date`(YYYY-MM-DD);**同赛道覆盖逻辑**: 若 `cert.trackId` 已存在,仅当 `accuracy > existing.accuracy` 时 `Object.assign` 更新。

**返回**: cert 对象。

#### `store.toggleFavorite(type, id)` / `store.isFavorite(type, id)`

**参数**:
- `type: "artworks" | "shop" | "knowledge"`
- `id: string`

**返回**:
- `toggleFavorite`: `boolean` (true 表示已收藏,false 表示已取消)
- `isFavorite`: `boolean`

#### `store.addToCart(id, qty=1)` / `setCartQty(id, qty)` / `removeFromCart(id)` / `clearCart()` / `cartCount()`

**参数**:
- `id: string` (商品 ID,对应 PRODUCTS 中条目)
- `qty: number` (>= 1,`setCartQty` 内部 `Math.max(1, qty)`)

**返回**: `void`(除 `cartCount()` 返回 `number`)。

#### `store.addOrder(order)`

**参数**: `order: { id?: string, items: Array, total: number, name: string, phone: string, address: string, pay: string }`

**行为**: 自动生成 `id`(`ORD-<base36>`)和 `createdAt`,unshift 到 `orders[]`,**并清空购物车**。

**返回**: order 对象。

#### `store.onChange(fn)`

**参数**: `fn: (state: State) => void`

**返回**: `() => void` (取消订阅函数)。

---

### 3.2 `i18n.js` 文案 API

#### `i18n.t(key, vars?)`

**参数**:
- `key: string` — 字典 key,如 `"nav.home"`、`"common.loading"`;
- `vars?: Object` — 变量替换,如 `i18n.t("common.qty", { n: 3 })` 替换 `{n}` 占位符。

**返回**: `string`;key 缺失时返回 key 本身。

#### `i18n.lang` (getter/setter)

**getter**: `"zh" | "en"`

**setter**: 写入 `localStorage.qcy_lang` 并触发 listeners,router 收到通知后重渲染当前页。

#### `i18n.toggle()` / `i18n.onChange(fn)`

- `toggle()`: 切换 zh ↔ en;
- `onChange(fn)`: 返回 unsub 函数。

---

### 3.3 `router.js` 路由 API

#### `define(path, loader)`

**参数**:
- `path: string` — 形如 `"/"`、`"/gallery/:id"`、`"/admin/*"`;
- `loader: () => Promise<Module>` — 动态 import 工厂。

**返回**: `void`;副作用注册到内部 `routes` 数组。

#### `initRouter(mainEl)` / `navigate(path)` / `updateActiveNav()`

- `initRouter(mainEl)`: 绑定 `hashchange` + `i18n.onChange` 监听,首次 `render()`。
- `navigate(path)`: `location.hash = path`,触发 hashchange。
- `updateActiveNav()`: 根据 hash 同步 `[data-nav]` active 类。

#### 页面模块约定

每个页面模块默认导出一个函数,签名为:

```typescript
export default function pageModule(
  params: Record<string, string>,  // 路由参数,如 { id: "art-001" }
  mainEl: HTMLElement               // 主容器(可选,某些页面自管布局)
): Promise<HTMLElement | (() => void) | void>
```

- 返回 `Node`: 追加到 main,若 Node 上有 `_cleanup()` 方法则作为 cleanup;
- 返回 `function`: 直接作为 cleanup(在下次路由前调用);
- 返回 `void`: 无 cleanup。

---

### 3.4 `ui.js` 组件 API

见 [§2.4](#24-uijs-共享-ui-工具)。所有函数签名与用法示例:

```javascript
import { el, toast, modal, loader, emptyState, reveal, revealAll, img, formatDate, esc, clear } from "./ui.js";

// 创建元素
const btn = el("button", { class: "btn btn-primary", onclick: () => {} }, ["确定"]);

// 提示条
toast("已加入购物车", "success");  // type: "" | "success" | "error"

// 模态框
const { close, el: modalEl } = modal({
  title: "提示",
  body: el("p", {}, ["内容"]),
  footer: el("button", { class: "btn btn-primary", onclick: close }, ["确定"]),
  size: "lg",  // 可选,默认无
  onClose: () => console.log("closed"),
});

// 加载/空态
mainEl.appendChild(loader("加载中…"));
mainEl.appendChild(emptyState("暂无作品", "○"));

// 入场动效
reveal(card);              // 单个观察
revealAll(mainEl);        // 容器内全部 .reveal 元素批量观察
```

---

### 3.5 `knowledge.js` 检索 API

#### `searchKnowledge(question)`

**参数**: `question: string` — 用户原始输入。

**返回**:
```typescript
{
  item: KnowledgeItem | null,        // 最佳匹配项
  confidence: number,                 // 0~1,= min(best.score / 20, 1)
  allResults: Array<{ item, score }>  // 所有得分 > 0 的结果,按分数降序
}
```

**示例**:
```javascript
import { searchKnowledge } from "./knowledge.js";

searchKnowledge("什么是綦江农民版画");
// {
//   item: { id: "qjq-001", category: "概述", poeticOpening: "...", facts: [...], source: "百度百科..." },
//   confidence: 1,  // 命中 PRESET_MATCH
//   allResults: [{ item, score: 20 }]
// }
```

#### `composeKnowledgeAnswer(query)`

**参数**: `query: string` — 用户原始输入。

**返回**:
```typescript
{
  hit: boolean,
  shortInput?: boolean,         // 输入过短(<3 字去标点后)
  missHint?: string,            // 兜底文案
  poetic?: string,              // 诗意开场
  facts?: string[],             // 原文 facts 数组
  factsHtml?: string[],         // 加粗后的 HTML 片段
  source?: string,              // 数据来源
  answerText?: string,          // 纯文本(去除 <strong>),供复制
  related?: string[],           // 2 条推荐问题
  item?: KnowledgeItem,
}
```

**示例**:
```javascript
composeKnowledgeAnswer("綦江版画的色彩特点");
// {
//   hit: true,
//   poetic: "在重庆綦江的木板上,农民用刀刻下生活……",
//   facts: ["其色彩鲜艳……", "采用多色粉印工艺……"],
//   factsHtml: ["其<strong>色彩鲜艳</strong>……", "采用<strong>多色粉印</strong>工艺……"],
//   source: "重庆市綦江区人民政府网",
//   answerText: "在重庆綦江的木板上……\n\n其色彩鲜艳……\n\n……\n\n彩彩 据……作答",
//   related: ["綦江版画的构图特色", "什么是民间艳彩"]
// }

composeKnowledgeAnswer("a");
// { hit: false, shortInput: true, missHint: "请再多说一点,彩彩才能更好地帮你。", related: [] }

composeKnowledgeAnswer("量子力学");
// { hit: false, missHint: "此问题出我所学,容我日后请教师父。", related: ["问题1", "问题2"] }
```

#### `retrieveKnowledge(query)` (兼容旧接口)

返回 `KnowledgeItem[]` (最多 3 条),内部调用 `searchKnowledge`。

---

## 4. 前端组件规范

### 4.1 设计系统 CSS 变量

**颜色系统** (见 [style.css#L6-L46](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/css/style.css)):

| 变量 | 色值 | 用途 |
|------|------|------|
| `--paper` | #FAF3E8 | 米纸底色 |
| `--paper-light` | #FFF8F0 | 亮纸(卡片底) |
| `--paper-old` | #EDE6D6 | 旧纸(占位) |
| `--paper-deep` | #E5DCC8 | 深纸 |
| `--ink` | #2E241E | 墨黑(正文) |
| `--ochre` | #B76E2E | 赭石(主按钮/链接) |
| `--brown` | #7B4A2C | 深褐(停止按钮) |
| `--cinnabar` | #D4451E | 朱砂(强调/徽章) |
| `--cinnabar-dk` | #8B2520 | 深朱砂 |
| `--gold` | #C9A961 | 哑金(边框/装饰) |
| `--pine` | #4A7C59 | 松绿 |
| `--earth` | #D4A843 | 土黄 |
| `--azure` | #2E5C8A | 宝蓝 |
| `--wood` | #5C3A22 | 木底褐 |
| `--indigo` | #4E5B8C | 靛青 |
| `--peony` | #C25A7A | 牡丹粉 |
| `--blueink` | #2A4A6E | 墨蓝青 |
| `--muted` | #6B5B4A | 次级文本 |
| `--line` | rgba(46,36,30,.14) | 细线 |
| `--line-strong` | rgba(46,36,30,.28) | 粗线 |

**圆角/阴影/尺寸**:
- `--r-sm: 8px` / `--r-md: 14px` / `--r-lg: 20px` / `--r-xl: 28px`
- `--shadow-card: 0 1px 2px rgba(46,36,30,.06), 0 8px 24px rgba(46,36,30,.08)`
- `--shadow-float: 0 8px 32px rgba(46,36,30,.18)`
- `--maxw: 1440px` (主容器) / `--maxw-wide: 1840px` (沉浸式)
- `--nav-h: 68px`

**字体栈**:
- `--f-serif: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", serif`
- `--f-sans: "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", system-ui, sans-serif`
- `--f-mono: "JetBrains Mono", "SF Mono", "Cascadia Code", Consolas, monospace`

### 4.2 通用组件类

**容器**:
- `.container` — 宽度 `min(100% - 40px, 1440px)`,水平居中,`z-index: 2`;
- `.container-wide` — 同上,最大 1840px(沉浸式场景);
- `.section` — `padding: 80px 0`(标准章节间距);
- `.section-sm` — `padding: 48px 0`(紧凑章节)。

**标题层级**:
- `.eyebrow` — 大写英文小标,字号 .78rem,字距 .28em,赭石色,前置 24px 横线;
- `.section-title` — flex column,gap 14px;
- `.section-head` — flex justify-between,标题与描述并列。

**按钮系统** (`.btn`):
- 通用属性: `padding: 12px 26px` / `border-radius: 999px` / `min-height: 44px` / `font-weight: 600`;
- 变体: `.btn-primary`(赭石) / `.btn-cinnabar`(朱砂) / `.btn-ghost`(透明描金) / `.btn-ink`(墨黑);
- 尺寸: `.btn-sm`(36px 高);
- 修饰: `.btn-block`(满宽);
- 禁用态: `:disabled { opacity: .5; cursor: not-allowed }`。

**卡片** (`.card`):
- 亮纸底 + 细线边框 + `--shadow-card`;
- hover: `translateY(-6px)` + `--shadow-float`;
- `.card-media` 固定 `aspect-ratio: 4/3`,`overflow: hidden`,内 img `object-fit: cover`,hover 时 `scale(1.04)`;
- `.card-tag` (大写英文 tag) + `.card-title` (serif) + `.card-desc` (muted)。

**网格**: `.grid` + `.grid-2/3/4` 列数修饰。

**徽章** (`.badge`): pill 形态,4 种语义色 `badge-cinnabar / badge-pine / badge-gold`。

**表单字段** (`.field`):
- label + input/textarea/select,min-height 44px;
- focus: `border-color: var(--ochre)`, `box-shadow: 0 0 0 3px rgba(183,110,46,.15)`;
- 错误态: `.field input.invalid { border-color: var(--cinnabar) }` + `.field .error` 文案。

**模态框** (`.modal-overlay` + `.modal`):
- 全屏遮罩 `rgba(46,36,30,.55)` + `backdrop-filter: blur(4px)`;
- 模态卡 `--r-xl` 圆角,max-width 640px,max-height 88dvh + 滚动;
- 结构: `.modal-head`(标题 + 关闭按钮) / `.modal-body` / `.modal-foot`;
- 尺寸修饰: `.modal-lg`。

**提示条** (`.toast-wrap` + `.toast`):
- 固定顶部右侧 `top: 84px; right: 20px`,`z-index: 3000`;
- 单条 2.6s 后渐隐,3s 后移除;
- type 修饰: 空字符串(默认) / `"success"` / `"error"`。

**加载态** (`.loader` + `.spinner`):
- flex column 居中,gap 16px,padding 80px 20px;
- spinner 38×38,3px 边框,顶部朱砂色,0.8s 线性旋转。

**空状态** (`.empty-state`):
- 居中文本 + 大字图标(`.ico`,2.4rem,opacity .6)。

**入场动效** (`.reveal` + `.reveal.in`):
- 初始 `opacity: 0`,可见后 `fadeUp .7s cubic-bezier(.2,.7,.2,1) forwards`;
- 通过 IntersectionObserver(threshold 0.12) 触发,只触发一次后 `unobserve`。

### 4.3 SVG 图标规范

- **统一 viewBox `0 0 24 24`**,stroke-width 1.4(收藏类 1.0 实心);
- `fill: none` + `stroke: currentColor` + `stroke-linecap="round"` + `stroke-linejoin="round"`;
- **禁止 emoji 与 unicode 字符**(项目硬约束);
- 使用方式: `<span class="ico-svg" html="<svg...>"></span>` 或通过 `el()` 内嵌;
- 尺寸修饰类: `.ico-16 / .ico-20 / .ico-nav`(22px)。

### 4.4 字体加载策略

[index.html](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/index.html) 通过 Google Fonts 加载:
- Noto Serif SC (400/500/700/900) — 标题;
- Noto Sans SC (400/500/700) — 正文;
- JetBrains Mono (400/500) — 等宽。

`<link rel="preconnect">` 提前建立 TLS 连接,降低首字节延迟。

---

## 5. 关键业务流程图

### 5.1 应用启动流程

```mermaid
flowchart TD
  A[浏览器加载 index.html] --> B[CSS + Google Fonts + model-viewer 并行加载]
  B --> C[main.js?v=21 执行]
  C --> D{readyState == loading?}
  D -- 是 --> E[等待 DOMContentLoaded]
  D -- 否 --> F[boot]
  E --> F
  F --> G{当前路径是首页 #/?}
  G -- 是 --> H[SplashManager.create 注入开场 DOM]
  G -- 否 --> I[buildHeader / buildFooter]
  H --> I
  I --> J[initRouter mainEl]
  J --> K[订阅 i18n.onChange 重渲染外壳]
  K --> L[router.render 首次路由匹配]
  L --> M{是否沉浸式路由?}
  M -- gallery/studio/guide/admin --> N[隐藏 header/footer]
  M -- 其他 --> O[显示 header/footer]
  N --> P[懒加载页面模块]
  O --> P
  P --> Q[await mod.default params mainEl]
  Q --> R[revealAll 触发入场动效]
  H -.用户点击/Enter.-> S[SplashManager.trigger 4 阶段动画 2.8s]
  S --> T[移除 splash DOM,主页浮现]
```

### 5.2 路由切换流程

```mermaid
flowchart TD
  A[location.hash 变化 / navigate 调用] --> B[window.hashchange 事件]
  B --> C[render 函数]
  C --> D[解析 hash,清洗查询参数]
  D --> E{路径属于沉浸式白名单?}
  E -- 是 --> F[document.body.add admin-body,隐藏 shell]
  E -- 否 --> G[document.body.remove admin-body,显示 shell]
  F --> H[updateActiveNav 同步导航激活态]
  G --> H
  H --> I[遍历 routes match 路径参数]
  I --> J{找到匹配?}
  J -- 否 --> K[加载 pages/notfound.js 兜底]
  J -- 是 --> L[执行 currentCleanup 清理上一页]
  L --> M[clear mainEl + scrollTo 0 0]
  M --> N[mainEl.appendChild loader]
  N --> O[await import 页面模块]
  O --> P{import 成功?}
  P -- 否 --> Q[console.error + 渲染 renderError 兜底卡片]
  P -- 是 --> R[移除 loader]
  R --> S[await mod.default params mainEl]
  S --> T{返回值类型?}
  T -- Node --> U[mainEl.appendChild node]
  T -- function --> V[currentCleanup = result]
  T -- void --> W[无 cleanup]
  U --> X[读取 node._cleanup 作为 cleanup]
  X --> Y[setTimeout 30ms 后 revealAll]
  V --> Y
  W --> Y
```

### 5.3 知识库三层检索流程

```mermaid
flowchart TD
  A[用户输入 question] --> B[composeKnowledgeAnswer]
  B --> C[trim + 去标点]
  C --> D{noPunct.length < 3?}
  D -- 是 --> E[返回 shortInput 兜底<br/>请再多说一点,彩彩才能更好地帮你。]
  D -- 否 --> F[searchKnowledge]
  F --> G[第一层 PRESET_MATCH Map]
  G --> H{questions 完全相等?}
  H -- 是 --> I[confidence = 1 直接返回]
  H -- 否 --> J[第二层 calculateRelevance 评分]
  J --> K[questions 完全匹配 +15 / 包含 +10]
  K --> L[keywords 精确匹配 +7/次]
  L --> M[分词模糊匹配 +2/次]
  M --> N[category 包含 +1]
  N --> O[filter score > 0 + sort 降序]
  O --> P[confidence = min best.score/20, 1]
  P --> Q{confidence < 0.3?}
  Q -- 是 --> R[返回 missHint 兜底<br/>此问题出我所学,容我日后请教师父。]
  Q -- 否 --> S[boldTerms 加粗关键术语]
  S --> T[模板拼接 poeticOpening + facts + 彩彩据 source 作答]
  T --> U[取次优匹配 questions 0 作为推荐]
  U --> V[返回 hit=true 结果]
```

### 5.4 版画定制三步流程

```mermaid
flowchart TD
  A[进入 #/customize] --> B[loadEditMode 检查 localStorage.qicai_custom_edit]
  B --> C{有未完成编辑?}
  C -- 是 --> D[加载订单图层状态]
  C -- 否 --> E[step = 1 空白状态]
  D --> F[渲染 Step1 选品]
  E --> F
  F --> G{用户选品类?}
  G -- 否 --> H[禁止解锁 Step2]
  G -- 是 --> I[选模板 CUSTOMIZE_TEMPLATES]
  I --> J[选作品 ARTWORKS]
  J --> K[addLayerFromWork 创建图层<br/>watchdog 重试 _layerRetryGuard 防死循环]
  K --> L[maxUnlockedStep = 2]
  L --> M[渲染 Step2 图层编辑器]
  M --> N[ensureTemplateImg 加载模板图]
  N --> O[renderPreview 绘制模板 + 图层]
  O --> P{用户操作?}
  P -- 拖拽 --> Q[mode = dragging,更新 layer.x/y]
  P -- 8 方向缩放手柄 --> R[mode = resizing,根据 handle 方向<br/>更新 scaleX/scaleY + clamp]
  P -- 左上金色旋转手柄 --> S[mode = rotating,<br/>atan2 算 startRotation,<br/>delta % 360 更新 rotation]
  P -- 删除按钮 --> T[移除图层,空时显示 empty-state]
  P -- 添加新图层 --> K
  Q --> U[requestAnimationFrame renderPreview]
  R --> U
  S --> U
  T --> U
  U --> V{点击下一步?}
  V -- 否 --> P
  V -- 是 --> W[maxUnlockedStep = 3]
  W --> X[exportComposite 生成 PNG dataURL]
  X --> Y[make120Thumb 生成 120×120 缩略图]
  Y --> Z[渲染 Step3 订单确认表单]
  Z --> AA{用户提交?}
  AA -- 取消 --> P
  AA -- 是 --> AB[组装订单对象<br/>previewImage = base64]
  AB --> AC[push 到 qicai_custom_orders]
  AC --> AD[清空 qicai_custom_edit]
  AD --> AE[navigate #/account 显示订单]
```

### 5.5 购物车与订单流程

```mermaid
flowchart TD
  A[商城 #/shop] --> B[store.isFavorite shop id]
  B --> C[点击收藏按钮]
  C --> D[store.toggleFavorite shop id 返回 true/false]
  D --> E[更新 UI 心形填充态]
  A --> F[点击加入购物车]
  F --> G[store.addToCart id qty]
  G --> H[store.cartCount 更新]
  H --> I[refreshI18n 同步 .cart-badge]
  A --> J[点击立即购买]
  J --> K[store.setBuyNow {id name price qty img}]
  K --> L[navigate #/shop/checkout]
  F --> M[navigate #/shop/cart]
  M --> N[store.setCartQty / removeFromCart]
  N --> O[点击去结算]
  O --> L
  L --> P[读取 buyNow 或 cart 准备商品列表]
  P --> Q[渲染表单 姓名/电话/地址/支付方式]
  Q --> R{校验通过?}
  R -- 否 --> S[.invalid 红框 + .error 文案]
  R -- 是 --> T[store.addOrder {items total name phone address pay}]
  T --> U[内部清空 cart]
  T --> V[store.clearBuyNow]
  U --> W[navigate #/shop/success/ORD-xxx]
  V --> W
  W --> X[渲染成功页 订单号 + 跳转链接]
```

### 5.6 数字人语音播报流程

```mermaid
flowchart TD
  A[用户在 #/guide 输入问题] --> B[composeKnowledgeAnswer 解析]
  B --> C{返回类型?}
  C -- shortInput --> D[显示 missHint 文案]
  C -- missHint 低置信 --> E[显示兜底 + 推荐问题]
  C -- hit --> F[渲染诗意开场段]
  F --> G[渲染 factsHtml 各段]
  G --> H[显示 彩彩据source作答]
  H --> I[prepareSpeechText 过滤 strong/source/emoji]
  I --> J[SpeechMgr.play text]
  J --> K{SpeechSynthesis 支持?}
  K -- 否 --> L[隐藏语音控制条 静默降级]
  K -- 是 --> M[选中文女声 Xiaoxiao/Xiaoyi]
  M --> N[引擎预热 onvoiceschanged + 短静默 utterance]
  N --> O[new SpeechSynthesisUtterance text]
  O --> P[设置 lang=zh-CN rate=0.9 pitch=1.1 volume=1.0]
  P --> Q[speechSynthesis.speak]
  Q --> R[控制条显示脉冲赭石点]
  R --> S{用户操作?}
  S -- 暂停 --> T[speechSynthesis.pause]
  S -- 恢复 --> U[speechSynthesis.resume]
  S -- 停止 --> V[speechSynthesis.cancel]
  S -- 音量滑块 --> W[utter.volume = v]
  S -- 新问题提交 --> V
  V --> X[控制条显示静态麦克风图标]
  T --> R
  U --> R
  W --> R
  Q -- onboundary --> Y[触发嘴型/点头动画]
  Q -- onend --> X
```

### 5.7 版画工坊五步创作流程

```mermaid
flowchart TD
  A[进入 #/studio 沉浸式] --> B[隐藏 shell]
  B --> C[初始化 Canvas 540×720]
  C --> D[Step1 绘制线稿]
  D --> E[画笔/橡皮工具]
  E --> F[笔刷粗细调节]
  F --> G[可选预设线稿 scenery / figures / ...]
  G --> H[Web Audio 沙沙声]
  H --> I{至少 1 笔?}
  I -- 否 --> I
  I -- 是 --> J[解锁 Step2]
  J --> K[Step2 模拟刻板]
  K --> L[刻刀工具 + 阴刻/阳刻模式]
  L --> M[刻刀粗细调节]
  M --> N[Web Audio 刻刀划木板声]
  N --> O{至少 1 刀?}
  O -- 否 --> O
  O -- 是 --> P[解锁 Step3]
  P --> Q[Step3 滚轮上墨]
  Q --> R[滚轮工具 + 滚轮大小]
  R --> S[黑卡/红卡/白卡/米黄卡纸切换]
  S --> T[Web Audio 滚轮上墨声]
  T --> U{至少 1 次?}
  U -- 否 --> U
  U -- 是 --> V[解锁 Step4]
  V --> W[Step4 拓印成画]
  W --> X[按住拖动模拟按压,压力越大显色越深]
  X --> Y[Web Audio 拓印按压声]
  Y --> Z{至少 1 次按压?}
  Z -- 否 --> Z
  Z -- 是 --> AA[解锁 Step5]
  AA --> BB[Step5 作品生成]
  BB --> CC[合成最终图像 dataURL]
  CC --> DD[store.addWork {score grade comment dataUrl}]
  DD --> EE[显示评分 + 评论 + 导出 PNG]
  EE --> FF[navigate #/account 查看作品]
```

---

## 6. 已知限制与优化建议

### 6.1 已知限制

| # | 限制 | 影响 | 现状 |
|---|------|------|------|
| L1 | **无后端服务,数据不跨设备同步** | 用户在不同浏览器/设备访问时无法共享 profile/works/orders | 项目定位为本地体验平台,硬约束 |
| L2 | **不连接真实支付** | 结算流程仅生成订单,无实际扣款 | 文化体验流程,硬约束 |
| L3 | **图片依赖 AI 动态生成** | 首屏需等待产图 API 响应;离线无法加载新图 | 项目硬约束(规避版权风险) |
| L4 | **Web Speech API 浏览器兼容性** | Safari 移动端 voices 加载延迟;部分浏览器不支持 | 已实现静默降级:不支持时隐藏控制条 |
| L5 | **TTS 首字符吞字** | Chrome 首次播报会丢失第一个字 | 已通过 `onvoiceschanged` 预热 + 短静默 utterance 修复 |
| L6 | **model-viewer 依赖 unpkg CDN** | CDN 不可达时 3D 展厅降级为静态图 | 已在 gallery.js 实现 fallback 提示 |
| L7 | **无构建系统** | 模块更新需手动改 `?v=N` 查询串破坏缓存 | 当前模块数较少,可接受 |
| L8 | **Canvas CORS 限制** | 跨域图片污染画布后无法 `toDataURL` | customize.js 已用 `crossOrigin="anonymous"` 二次加载规避 |
| L9 | **知识库固定 15 条** | 用户提问超出覆盖范围时返回兜底文案 | 通过推荐问题引导用户回到知识范围 |
| L10 | **localStorage 配额约 5MB** | 大量 base64 作品图可能撑爆 | works/knowledgeCards 未做容量管理,长期使用有风险 |
| L11 | **无 PWA / Service Worker** | 离线不可用 | 未实施 |
| L12 | **移动端断点未充分验证** | 浏览器自动化测试超时,响应式回归未完成 | 待补完 |
| L13 | **i18n 英文翻译覆盖率约 95%** | 少量新增文案仅中文 | 需补全英文字典 |

### 6.2 优化建议

#### 性能优化

- **P1 引入构建工具**: 迁移至 Vite(esbuild),自动 tree-shaking 与哈希指纹,告别手动 `?v=N`;
- **P2 Service Worker 缓存**: 注册 SW 缓存静态资源 + Google Fonts,model-viewer 离线降级更彻底;
- **P3 图片懒加载策略升级**: 当前 `loading="lazy"` 仅作用于 viewport 内,可引入 LQIP(低质量占位图)或 BlurHash 提升感知速度;
- **P4 知识库检索索引化**: 15 条数据当前 O(n) 评分,可预构建倒排索引 `keyword → [itemIds]`,问句分词后 O(1) 查找;
- **P5 Canvas 重绘合并**: customize.js 每次 pointermove 都 `requestAnimationFrame`,已用 rafId 去重;studio.js 可同样改造避免频繁重绘。

#### 可维护性优化

- **M1 抽离 constants**: 将 `STORAGE_KEY`、`SCHEMA_VERSION`、`CANVAS_W/H`、颜色 hex 等集中到 `js/constants.js`;
- **M2 类型补充**: 引入 JSDoc 注释或 TypeScript 检查(jsconfig.json + checkJs),IDE 提示 store.state schema;
- **M3 单元测试**: knowledge.js 的 `calculateRelevance` / `composeKnowledgeAnswer` 纯函数,适合用 Vitest 覆盖;
- **M4 错误上报**: 在 router 的 catch 与 store 的 catch 中接入 Sentry/LogRocket,收集生产异常;
- **M5 模块拆分**: customize.js 单文件已超 800 行,可拆为 `customize/state.js` / `customize/layers.js` / `customize/render.js` / `customize/export.js`。

#### 可访问性优化

- **A1 沉浸式路由无 skip-link**: `/gallery`、`/studio`、`/guide` 隐藏 header 后,键盘用户无快速跳转入口,可在每个沉浸式页面顶部补 `.skip-link`;
- **A2 Canvas 内容无文字替代**: studio/customize 的画布操作对屏幕阅读器不可见,应补充 `aria-label` 描述当前状态(如"已绘制 5 笔,共 12 刀");
- **A3 模态框焦点陷阱**: 当前 modal 仅 Esc/遮罩关闭,未实现 Tab 循环,需 `focus-trap` 逻辑;
- **A4 颜色对比度**: `--muted: #6B5B4A` 在 `--paper` 上对比度约 4.5:1,边缘达标,长文本建议加深至 #5A4A39。

#### 兼容性优化

- **C1 Safari iOS 14 以下不支持 `aspect-ratio`**: card-media 可加 padding-top hack 兜底;
- **C2 `backdrop-filter` Firefox 旧版不支持**: 已加 `-webkit-` 前缀,可补 `@supports not (backdrop-filter: blur(1px))` 提供 fallback 纯色背景;
- **C3 IntersectionObserver Safari 12- 不支持**: 可引入 polyfill 或 `if (!('IntersectionObserver' in window)) revealAll 直接加 .in 类`;
- **C4 Web Speech API 移动端需用户手势触发**: 已遵循,首次播报由用户提交问题触发。

---

## 7. 部署流程与环境要求

### 7.1 环境要求

**运行环境**:

| 项 | 要求 |
|----|------|
| 浏览器 | Chrome ≥ 90 / Edge ≥ 90 / Firefox ≥ 88 / Safari ≥ 14 |
| ES Modules | 必须支持(所有现代浏览器默认支持) |
| JavaScript 特性 | ES2020(async/await、optional chaining、nullish coalescing、`Array.from`、`Map`、`Set`、`Promise.allSettled`) |
| Web APIs | localStorage、IntersectionObserver、Canvas 2D、Web Audio API(可选)、Web Speech API(可选,降级)、hashchange、Fetch(产图 API) |
| Web Components | `model-viewer` Custom Element(unpkg CDN) |

**开发环境**:

| 项 | 要求 |
|----|------|
| Node.js | ≥ 18(仅用于本地静态服务器,非构建) |
| 编辑器 | VSCode / Trae CN + Live Server 扩展 |
| 字体 | Google Fonts 可访问(Noto Serif SC / Noto Sans SC / JetBrains Mono) |

### 7.2 目录结构

```
2、綦彩版韵/
├── index.html                  # 入口 HTML
├── css/
│   └── style.css               # 全局样式 + 组件类 + 沉浸式页面样式
├── js/
│   ├── main.js                 # 应用入口 + SplashManager
│   ├── router.js               # Hash 路由
│   ├── shell.js                # 头部 + 页脚 + i18n 刷新
│   ├── i18n.js                 # 双语字典 + 切换
│   ├── store.js                # localStorage 状态管理
│   ├── ui.js                   # 通用 UI 工具 + SVG 图标
│   ├── data.js                 # 静态数据 + IMG() 产图
│   ├── knowledge.js            # 知识库 + 三层检索
│   ├── customize-data.js       # 定制模板与品类数据
│   └── pages/
│       ├── home.js
│       ├── gallery.js
│       ├── artwork.js
│       ├── studio.js
│       ├── heritage.js
│       ├── quiz.js
│       ├── quizArena.js
│       ├── certificates.js
│       ├── certificate.js
│       ├── guide.js
│       ├── shop.js
│       ├── product.js
│       ├── cart.js
│       ├── checkout.js
│       ├── orderSuccess.js
│       ├── customize.js
│       ├── account.js
│       ├── support.js
│       ├── legal.js
│       ├── admin.js
│       └── notfound.js
├── data/
│   ├── knowledge-base.ts       # 知识库 TS 源(供参考)
│   ├── 綦江农民版画知识库.md   # 原始知识库 Markdown
│   ├── technical-document.md   # 本技术文档
│   └── *.md                    # 各功能 prompt 与改进记录
├── images/
│   └── 开场版画.jpg             # Splash 背景图(唯二本地资源之一)
└── .trae/
    └── documents/
        └── printmaking-customization-module.md  # 定制模块文档
```

### 7.3 本地启动

由于是纯静态站点,任一静态文件服务器即可:

**方式一: VSCode Live Server**

1. 安装 Live Server 扩展;
2. 右键 `index.html` → "Open with Live Server";
3. 浏览器自动打开 `http://127.0.0.1:5500/`。

**方式二: Node http-server**

```bash
npx http-server . -p 8080 -c-1
# 打开 http://localhost:8080/
```

**方式三: Python 内置服务器**

```bash
cd frontend
python -m http.server 8080
```

> 注意: 必须 HTTP(S) 协议访问,**不可 `file://` 直接打开**,否则 ES Modules 的 CORS 策略会阻止模块加载。

### 7.4 生产部署

**静态托管方案**(任选其一):

1. **Nginx**:
   ```nginx
   server {
     listen 80;
     server_name qicai-banyun.example.com;
     root /var/www/qicai-banyun;
     index index.html;

     # SPA fallback: 所有未匹配路径回退到 index.html
     location / {
       try_files $uri /index.html;
     }

     # 静态资源长缓存(注意 ?v=N 查询串已破坏缓存)
     location ~* \.(js|css|jpg|png|svg|woff2)$ {
       expires 30d;
       add_header Cache-Control "public, immutable";
     }

     # 关键: 关闭 MIME 嗅探,确保 .js 以 ES Module 加载
     location ~ \.js$ {
       add_header Content-Type "application/javascript; charset=utf-8";
     }

     # 启用 Brotli/Gzip 压缩
     gzip on;
     gzip_types text/css application/javascript application/json image/svg+xml;
   }
   ```

2. **CDN 静态站点**(Cloudflare Pages / Vercel / Netlify):
   - 构建命令: 无(纯静态);
   - 输出目录: 项目根目录;
   - SPA fallback: 配置 404 重定向到 `/index.html`(因使用 hash 路由,实际不需要 SPA fallback,但建议加上以防直接访问深链)。

3. **对象存储 + CDN**(七牛云 / 阿里云 OSS):
   - 上传整个项目目录;
   - 设置默认主页为 `index.html`;
   - 绑定 CDN 域名;
   - 启用 HTTPS(Google Fonts 与 model-viewer unpkg 均要求 HTTPS)。

### 7.5 缓存破坏策略

当前采用 **`?v=N` 查询串**方式:

- 修改文件后,在 [index.html](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/index.html) 与 [main.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/main.js) 中递增对应模块的版本号;
- 例如修改 `customize.js` 后,将 `define("/customize", () => import("./pages/customize.js?v=9"))` 改为 `?v=10`;
- CSS 修改在 [index.html#L12](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/index.html) 递增 `style.css?v=44`。

### 7.6 环境变量

本项目 **无环境变量依赖**,所有配置均在代码中硬编码。如需切换产图 API 域名,修改 [data.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/data.js) 中的 `IMG()` 函数。

### 7.7 监控与运维

- **错误监控**: 当前仅 `console.error` / `console.warn`,建议接入 Sentry browser SDK 收集 router 异常与 store 写入失败;
- **用户行为**: 当前 `store.browseHistory` 已记录访问足迹,可在 account 页查看;
- **数据备份**: localStorage 数据随浏览器,清理浏览器数据会丢失,建议在 `store.persist()` 后增加导出 JSON 功能(可在 account 页"清空数据"旁补"导出数据"按钮)。

### 7.8 升级与回滚

- **升级**: 直接覆盖静态文件 + 递增 `?v=N`;由于 localStorage 带 `version` 字段,未来 schema 变更时在 `migrate()` 中编写迁移逻辑;
- **回滚**: 还原静态文件 + 保持或递减 `?v=N`(避免缓存旧版本);localStorage 数据兼容则无需清理。

---

## 附录 A:模块依赖关系图

```mermaid
graph LR
  main[main.js] --> router[router.js]
  main --> shell[shell.js]
  main --> i18n[i18n.js]
  router --> ui[ui.js]
  router --> i18n
  shell --> i18n
  shell --> store[store.js]
  shell --> ui
  pages[pages/*.js] --> ui
  pages --> store
  pages --> i18n
  pages --> data[data.js]
  pages --> knowledge[knowledge.js]
  pages --> router
  guide[guide.js] --> knowledge
  customize[customize.js] --> customize-data[customize-data.js]
  customize --> store
  customize --> ui
  customize --> router
  data --> IMGAPI[IMG API]
```

## 附录 B:localStorage 键值清单

| Key | 写入者 | 用途 | 格式 |
|-----|--------|------|------|
| `qcy_archive_v1` | store.js | 全站主存档 | JSON State 对象(见 §2.3) |
| `qcy_archive_v1_broken_<ts>` | store.js | 损坏数据隔离 | 原始 raw 字符串 |
| `qcy_lang` | i18n.js | 语言偏好 | `"zh"` / `"en"` |
| `qicai_custom_orders` | customize.js | 定制订单列表 | JSON 数组 |
| `qicai_custom_edit` | customize.js | 当前编辑订单 ID | 字符串 |

## 附录 C:外部资源依赖

| 资源 | URL | 用途 | 失败降级 |
|------|-----|------|---------|
| Google Fonts | `fonts.googleapis.com/css2?family=Noto+Serif+SC...` | 字体 | 降级到 serif/sans-serif 系统字体栈 |
| model-viewer | `unpkg.com/@google/model-viewer/dist/model-viewer.min.js` | 3D 展厅 | gallery.js 渲染 `.gallery-fallback` 提示,切换为静态图 |
| Trae 产图 API | `trae-api-cn.mchost.guru/api/ide/v1/text_to_image` | 全站图片 | img 标签 `onerror` 显示米纸色占位背景 + alt 转 aria-label |
