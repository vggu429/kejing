/* ============================================================
   user-gallery.js — 用户上传到数字展厅的作品
   数据存 localStorage，和官方 ARTWORKS 混排展示
   ============================================================ */
const KEY = "qicai_user_artworks";

export function listUserArtworks() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
  catch (e) { return []; }
}

export function addUserArtwork({ name, artist, desc, img }) {
  const l = listUserArtworks();
  const item = {
    id: "ug-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: name || "未命名作品",
    enName: name || "",
    artist: artist || "匿名创作者",
    enArtist: artist || "",
    categoryName: "用户创作",
    enCategoryName: "User Creation",
    year: new Date().getFullYear() + "",
    material: "数字版画",
    enMaterial: "Digital Print",
    size: "—",
    enSize: "—",
    technique: "数字创作",
    enTechnique: "Digital",
    img: img,
    background: desc || "用户上传的原创版画作品。",
    enBackground: desc || "",
    pattern: "用户原创纹样。",
    enPattern: "",
    culture: "用户共创作品。",
    enCulture: "",
    source: "用户上传",
    enSource: "User Upload",
    isUser: true,
    createdAt: Date.now(),
  };
  l.unshift(item);
  localStorage.setItem(KEY, JSON.stringify(l));
  return item;
}

export function removeUserArtwork(id) {
  const l = listUserArtworks().filter(x => x.id !== id);
  localStorage.setItem(KEY, JSON.stringify(l));
}
