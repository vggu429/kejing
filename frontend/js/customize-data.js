/* ============================================================
   customize-data.js — 版画定制模板数据
   6 分类 × 14 模板，模板预览图通过 IMG() 动态生成
   overlayArea 为百分比坐标，标注作品放置区域
   ============================================================ */
import { IMG } from "./data.js";

/* ---------- SVG 图标（遵循 ui.js 风格：细线无填充） ---------- */
const _svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const ICON_MAGNET = _svg('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M5 11h14"/><path d="M8 15v2M12 15v2M16 15v2"/>');
export const ICON_BAG = _svg('<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>');
export const ICON_PHONE = _svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 5h4"/><circle cx="12" cy="18" r="1"/>');
export const ICON_SCARF = _svg('<path d="M12 3l4 4-4 4-4-4 4-4z"/><path d="M8 11v6M12 11v8M16 11v6"/>');
export const ICON_CALENDAR = _svg('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9h16M8 3v4M16 3v4M8 14h2v2H8z"/>');
export const ICON_TICKET = _svg('<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M14 6v12"/>');

/* ---------- 6 个定制分类 ---------- */
export const CUSTOMIZE_CATEGORIES = [
  { id: "fridge-magnet", name: "冰箱贴", en: "Fridge Magnet",
    icon: ICON_MAGNET,
    composite: { alpha: 1, blendMode: "source-over" } },
  { id: "canvas-bag", name: "帆布袋", en: "Canvas Bag",
    icon: ICON_BAG,
    composite: { alpha: 1, blendMode: "multiply" } },
  { id: "phone-case", name: "手机壳", en: "Phone Case",
    icon: ICON_PHONE,
    composite: { alpha: 1, blendMode: "source-over",
                 avoidZone: { x: 35, y: 4, w: 30, h: 8 } } },
  { id: "silk-scarf", name: "丝巾", en: "Silk Scarf",
    icon: ICON_SCARF,
    composite: { alpha: 0.9, blendMode: "multiply", repeatable: true } },
  { id: "wood-calendar", name: "木版日历", en: "Wood Calendar",
    icon: ICON_CALENDAR,
    composite: { alpha: 1, blendMode: "multiply", showBase: true } },
  { id: "hologram-ticket", name: "全息票券", en: "Hologram Ticket",
    icon: ICON_TICKET,
    composite: { alpha: 1, blendMode: "source-over" } },
];

/* ---------- 14 个定制模板 ---------- */
export const CUSTOMIZE_TEMPLATES = [
  /* 冰箱贴 ×3 */
  { id: "tm-magnet-round", category: "fridge-magnet", categoryName: "冰箱贴",
    name: "圆心版冰箱贴",
    previewImage: IMG("Square fridge magnet product photo, round ceramic tile with cinnabar red border, center blank light gray square area, cream paper background, Qijiang folk pattern watermark corners", "square"),
    overlayArea: { x: 25, y: 25, w: 50, h: 50 },
    price: 39, description: "圆形磁吸冰箱贴，5cm 直径，画面居中拓印。" },
  { id: "tm-magnet-square", category: "fridge-magnet", categoryName: "冰箱贴",
    name: "方拓版冰箱贴",
    previewImage: IMG("Square fridge magnet product photo, square ceramic tile ochre border, center blank light gray area, cream background, traditional folk art border pattern", "square"),
    overlayArea: { x: 20, y: 20, w: 60, h: 60 },
    price: 35, description: "方形磁吸冰箱贴，6cm 边长，大画幅展示。" },
  { id: "tm-magnet-shape", category: "fridge-magnet", categoryName: "冰箱贴",
    name: "异形冰箱贴",
    previewImage: IMG("Irregular shaped fridge magnet, folk art silhouette outline, ochre and cinnabar tones, center blank area, cream paper background", "square"),
    overlayArea: { x: 30, y: 30, w: 40, h: 40 },
    price: 42, description: "异形轮廓冰箱贴，依画面裁切外形。" },

  /* 帆布袋 ×2 */
  { id: "tm-bag-front", category: "canvas-bag", categoryName: "帆布袋",
    name: "单面印帆布袋",
    previewImage: IMG("Natural canvas tote bag product photo, off-white fabric, center blank square area on bag body, handle visible at top, studio lighting, cream background", "square"),
    overlayArea: { x: 25, y: 30, w: 50, h: 45 },
    price: 68, description: "自然色帆布袋，正面居中印刷，A4 尺寸。" },
  { id: "tm-bag-double", category: "canvas-bag", categoryName: "帆布袋",
    name: "双面印帆布袋",
    previewImage: IMG("Canvas tote bag product photo showing both sides, natural off-white fabric, center blank square area, thick handle, cream background", "square"),
    overlayArea: { x: 30, y: 28, w: 40, h: 40 },
    price: 88, description: "双面印刷帆布袋，正反各一幅版画。" },

  /* 手机壳 ×2 (已移除折叠屏款) */
  { id: "tm-phone-straight", category: "phone-case", categoryName: "手机壳",
    name: "直板手机壳",
    previewImage: IMG("Vertical phone case product photo, off-white shell, vertical proportions, center blank vertical area, top semi-transparent black camera cutout zone indicator, cream background", "portrait_4_3"),
    overlayArea: { x: 15, y: 18, w: 70, h: 65 },
    price: 59, description: "直板手机壳，画面纵向居中，顶部避让摄像头。" },
  { id: "tm-phone-classic", category: "phone-case", categoryName: "手机壳",
    name: "经典款手机壳",
    previewImage: IMG("Classic vertical phone case product photo, matte off-white shell, slim vertical proportions, center blank vertical area, top camera cutout zone with dashed line, cream background", "portrait_4_3"),
    overlayArea: { x: 18, y: 20, w: 64, h: 60 },
    price: 65, description: "经典款手机壳，画面纵向居中，适配多机型。" },

  /* 丝巾 ×3 */
  { id: "tm-scarf-small", category: "silk-scarf", categoryName: "丝巾",
    name: "小方巾",
    previewImage: IMG("Square silk scarf product photo, light beige fabric, center blank square area, faint ochre scrolling vine motif border, cream background", "square"),
    overlayArea: { x: 22, y: 22, w: 56, h: 56 },
    price: 128, description: "小方巾 45×45cm，单幅居中或四方平铺。" },
  { id: "tm-scarf-long", category: "silk-scarf", categoryName: "丝巾",
    name: "长丝巾",
    previewImage: IMG("Elongated silk scarf product photo, light beige fabric, center blank rectangular area, vine motif border, cream background", "landscape_4_3"),
    overlayArea: { x: 15, y: 25, w: 70, h: 50 },
    price: 158, description: "长丝巾 180×45cm，横幅居中展示。" },
  { id: "tm-scarf-tile", category: "silk-scarf", categoryName: "丝巾",
    name: "拼色方巾",
    previewImage: IMG("Square silk scarf with two-tone color blocks, light beige and soft ochre, center blank area, decorative border, cream background", "square"),
    overlayArea: { x: 25, y: 25, w: 50, h: 50 },
    price: 148, description: "拼色方巾 55×55cm，双色调搭配。" },

  /* 木版日历 ×2 */
  { id: "tm-cal-desk", category: "wood-calendar", categoryName: "木版日历",
    name: "立式木日历",
    previewImage: IMG("Wooden desk calendar product photo, walnut wood base at bottom, upright card above with blank square area on front, warm wood texture, cream background", "square"),
    overlayArea: { x: 25, y: 15, w: 50, h: 50 },
    price: 98, description: "胡桃木底座 + 立式卡片，画面印于卡面。" },
  { id: "tm-cal-wall", category: "wood-calendar", categoryName: "木版日历",
    name: "挂式木日历",
    previewImage: IMG("Wall wooden calendar product photo, wood frame, blank square area on card front, warm brown wood texture, cream background", "square"),
    overlayArea: { x: 20, y: 20, w: 60, h: 55 },
    price: 118, description: "木质框架挂式日历，大画幅卡面。" },

  /* 全息票券 ×2 */
  { id: "tm-ticket-single", category: "hologram-ticket", categoryName: "全息票券",
    name: "单券全息票",
    previewImage: IMG("Vertical hologram ticket stub product photo, semi-transparent iridescent gradient base, center blank vertical area, bottom perforation decorative line, cream background", "portrait_4_3"),
    overlayArea: { x: 18, y: 15, w: 64, h: 60 },
    price: 29, description: "全息票券，半透明虹彩底，画面半透显示。" },
  { id: "tm-ticket-set", category: "hologram-ticket", categoryName: "全息票券",
    name: "套券全息票",
    previewImage: IMG("Set of hologram ticket stubs, semi-transparent iridescent, vertical proportions, center blank areas, perforation lines, cream background", "portrait_4_3"),
    overlayArea: { x: 20, y: 18, w: 60, h: 58 },
    price: 49, description: "全息套券 3 张，每张可印不同作品。" },
];
