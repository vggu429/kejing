/* ============================================================
   ugc.js — 用户创作上架（UGC 商城）
   用户把自创版画/纹样作品上架到文创商城，数据存本机 localStorage。
   商品字段对齐 SHOP_ITEMS（id,name,enName,price,img,desc,enDesc,category,stock）
   ============================================================ */
const UGC_KEY = "qicai_ugc_listings";

export function ugcList() {
  try { return JSON.parse(localStorage.getItem(UGC_KEY) || "[]"); }
  catch (e) { return []; }
}

export function ugcAdd({ name, price, img, desc, seller, category }) {
  const l = ugcList();
  const item = {
    id: "u-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name,
    enName: name,
    price: Math.max(1, Math.round(Number(price) || 0)),
    img: img || "",
    desc: desc || "用户原创作品",
    enDesc: desc || "User original work",
    category: category || "ugc",
    stock: 99,
    seller: seller || "本机创作者",
    isUgc: true,
    createdAt: Date.now(),
  };
  l.unshift(item);
  localStorage.setItem(UGC_KEY, JSON.stringify(l));
  return item;
}

export function ugcRemove(id) {
  const l = ugcList().filter(x => x.id !== id);
  localStorage.setItem(UGC_KEY, JSON.stringify(l));
}

export function ugcFind(id) {
  return ugcList().find(x => x.id === id);
}

export function ugcUpdate(id, patch) {
  const l = ugcList();
  const it = l.find(x => x.id === id);
  if (!it) return null;
  Object.assign(it, patch);
  if (patch.price) it.price = Math.max(1, Math.round(Number(patch.price) || 0));
  localStorage.setItem(UGC_KEY, JSON.stringify(l));
  return it;
}
