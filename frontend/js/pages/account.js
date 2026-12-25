/* 我的版画空间 — 本地个人中心 */
import { i18n } from "../i18n.js";
import { el, emptyState, formatDate, toast, modal } from "../ui.js";
import { store } from "../store.js";
import { QUIZ_TRACKS, ARTWORKS, SHOP_ITEMS, KNOWLEDGE_BASE } from "../data.js";
import { ugcAdd, ugcList, ugcRemove, ugcUpdate } from "../ugc.js";
import { auth } from "../auth.js";

const AVATAR_COLORS = ["#8B0000", "#A52A2A", "#4A7C59", "#2E5C8A", "#6B1F1F", "#C9A961"];
const AVATAR_CHARS = ["版", "綦", "彩", "韵", "刀", "墨", "纸", "印"];

export default function account() {
  const profile = store.state.profile;
  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });
  container.appendChild(el("h2", { style: "margin-bottom:24px" }, [i18n.t("account.title")]));

  const grid = el("div", { class: "account-grid" });

  /* ---------- 侧栏 ---------- */
  const side = el("div", { class: "account-side" });
  const avatar = el("div", { class: "avatar-pick", title: "点击更换头像", role: "button", tabindex: "0", style: "background:" + profile.avatarColor }, [profile.avatar]);
  avatar.addEventListener("click", openAvatarPicker);
  avatar.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAvatarPicker(); } });
  side.appendChild(avatar);
  const displayName = auth.isLoggedIn ? auth.user.nickname : "刻镜访客";
  side.appendChild(el("div", { style: "text-align:center" }, [
    el("div", { style: "font-family:var(--f-serif);font-size:1.2rem;font-weight:700" }, ["你好，"]),
    el("div", { style: "color:var(--ochre);font-weight:600;" }, [displayName]),
    auth.isLoggedIn
      ? el("div", { style: "font-size:.74rem;color:var(--muted);margin-top:4px;" }, ["@" + auth.user.username])
      : el("div", { style: "font-size:.74rem;margin-top:6px;" }, [
          el("a", { href: "#/login", style: "color:var(--cinnabar);text-decoration:none;" }, ["立即登录 →"])
        ]),
  ]));

  const nav = el("div", { class: "account-nav", role: "tablist" });
  const tabs = [
    { id: "works", icon: "作", label: i18n.t("account.tabs.works"), count: store.state.works.length },
    { id: "selling", icon: "售", label: "我的在售", count: ugcList().length, new: true },
    { id: "certs", icon: "证", label: i18n.t("account.tabs.certs"), count: store.state.certificates.length, new: true },
    { id: "orders", icon: "购", label: "购买记录", count: store.state.orders.length },
    { id: "custom", icon: "定", label: i18n.t("account.tabs.custom"), count: getCustomOrders().length, new: true },
    { id: "study", icon: "学", label: i18n.t("account.tabs.study") },
    { id: "knowledge", icon: "问", label: i18n.t("account.tabs.knowledge"), count: store.state.knowledgeCards.length },
    { id: "fav", icon: "藏", label: "我的收藏", count: (store.state.favorites.artworks||[]).length + (store.state.favorites.shop||[]).length + (store.state.favorites.knowledge||[]).length },
    { id: "profile", icon: "设", label: i18n.t("account.tabs.profile") },
  ];
  let activeTab = "works";
  tabs.forEach(t => {
    const a = el("a", { href: "#", role: "tab", class: (t.id === activeTab ? "active" : "") + (t.new ? " has-new" : ""), onclick: e => { e.preventDefault(); activeTab = t.id; nav.querySelectorAll("a").forEach(x => x.classList.remove("active")); a.classList.add("active"); renderTab(); } }, [
      el("span", { class: "account-nav-ico" }, [t.icon]),
      el("span", {}, [t.label]),
      t.count != null ? el("span", { class: "badge", style: "font-size:.7rem;margin-left:8px" }, [String(t.count)]) : null,
    ].filter(Boolean));
    nav.appendChild(a);
  });
  side.appendChild(nav);

  grid.appendChild(side);

  /* ---------- 内容面板 ---------- */
  const panel = el("div", { class: "tab-panels", id: "account-panel" });
  grid.appendChild(panel);
  container.appendChild(grid);
  sec.appendChild(container);

  function renderTab() {
    while (panel.firstChild) panel.removeChild(panel.firstChild);
    if (activeTab === "works") renderWorks();
    else if (activeTab === "selling") renderSelling();
    else if (activeTab === "certs") renderCerts();
    else if (activeTab === "orders") renderOrders();
    else if (activeTab === "custom") renderCustom();
    else if (activeTab === "study") renderStudy();
    else if (activeTab === "knowledge") renderKnowledge();
    else if (activeTab === "fav") renderFavorites();
    else renderProfile();
  }

  function renderWorks() {
    const works = store.state.works;
    if (!works.length) { panel.appendChild(emptyState(i18n.t("account.works.empty"), "作")); return; }
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("account.tabs.works") + " · " + works.length]));
    const grid2 = el("div", { class: "grid grid-3" });
    works.forEach(w => {
      const card = el("div", { class: "card" }, [
        el("div", { style: "aspect-ratio:3/4;background:" + (w.cardHex || "#1a1410") + ";overflow:hidden" }, [
          w.dataUrl ? el("img", { src: w.dataUrl, alt: w.id, style: "width:100%;height:100%;object-fit:cover" }) : null,
        ].filter(Boolean)),
        el("div", { class: "card-body" }, [
          el("div", { style: "display:flex;justify-content:space-between;align-items:center" }, [
            el("span", { class: "badge badge-cinnabar" }, [w.grade]),
            el("span", { style: "font-family:var(--f-serif);font-size:1.4rem;color:var(--cinnabar);font-weight:700" }, [String(w.score)]),
          ]),
          el("div", { style: "font-family:var(--f-mono);font-size:.74rem;color:var(--ochre);margin:6px 0" }, [w.id]),
          el("div", { style: "font-size:.82rem;color:var(--muted);line-height:1.6" }, [w.comment]),
          el("div", { style: "display:flex;gap:6px;margin-top:10px" }, [
            el("button", { class: "btn btn-ghost btn-sm", style: "flex:1", onclick: () => { const a = document.createElement("a"); a.href = w.dataUrl; a.download = w.id + ".png"; a.click(); } }, ["⬇ PNG"]),
            el("button", { class: "btn btn-ghost btn-sm", style: "flex:1", onclick: () => { store.removeWork(w.id); renderTab(); toast(i18n.t("toast.removed"), ""); } }, ["× 删除"]),
            el("button", { class: "btn btn-cinnabar btn-sm", style: "flex:1", onclick: () => openListModal(w) }, ["上架"]),
          ]),
        ]),
      ]);
      grid2.appendChild(card);
    });
    panel.appendChild(grid2);
  }

  /* ---------- 上架售卖：完整表单 modal ---------- */
  function openListModal(w) {
    if (!w.dataUrl) { toast("该作品无画稿，无法上架", ""); return; }
    const defaultName = (w.comment || "我的版画").slice(0, 16);

    const nameInput = el("input", { value: defaultName, placeholder: "给作品起个名字（16字以内）", maxlength: "16", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;" });
    const priceInput = el("input", { type: "number", value: "39", min: "1", placeholder: "售价（元）", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;" });
    const descInput = el("textarea", { rows: "3", placeholder: "写一句作品介绍，说说灵感和寓意", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.88rem;resize:vertical;" });
    descInput.value = w.comment || "用户原创版画";

    const sellerInput = el("input", { value: profile.nickname || "本机创作者", placeholder: "卖家昵称", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;" });

    const preview = el("div", { style: "width:180px;height:220px;background:#FAF3E8;border:1px solid var(--line);border-radius:var(--r-md);overflow:hidden;flex-shrink:0;" }, [
      el("img", { src: w.dataUrl, alt: "预览", style: "width:100%;height:100%;object-fit:cover;" }),
    ]);

    const form = el("div", { style: "flex:1;display:flex;flex-direction:column;gap:10px;" }, [
      el("label", { style: "font-size:.82rem;font-weight:600;color:var(--brown);" }, ["商品名称"]),
      nameInput,
      el("label", { style: "font-size:.82rem;font-weight:600;color:var(--brown);" }, ["售价（元）"]),
      priceInput,
      el("label", { style: "font-size:.82rem;font-weight:600;color:var(--brown);" }, ["作品介绍"]),
      descInput,
      el("label", { style: "font-size:.82rem;font-weight:600;color:var(--brown);" }, ["卖家昵称"]),
      sellerInput,
    ]);

    const body = el("div", { style: "display:flex;gap:18px;flex-wrap:wrap;" }, [preview, form]);

    const submitBtn = el("button", { class: "btn btn-cinnabar", style: "flex:1;padding:12px;" }, ["确认上架到文创商城"]);
    submitBtn.addEventListener("click", () => {
      const nm = (nameInput.value || "").trim();
      const pr = Math.max(1, Math.round(Number(priceInput.value) || 0));
      if (!nm) { toast("请填写商品名称", ""); return; }
      if (!pr || pr < 1) { toast("请填写合理售价", ""); return; }
      ugcAdd({
        name: nm,
        price: pr,
        img: w.dataUrl,
        desc: (descInput.value || "").trim() || "用户原创版画",
        seller: (sellerInput.value || "").trim() || "本机创作者",
        category: "ugc",
      });
      toast("已上架！可去「我的在售」或文创商城查看", "success");
      modalClose.close();
      renderTab();
    });

    const modalClose = modal({
      title: "上架作品到文创商城",
      body: body,
      footer: el("div", { style: "display:flex;gap:10px;" }, [
        el("button", { class: "btn btn-ghost", style: "flex:1;padding:12px;", onclick: () => modalClose.close() }, ["取消"]),
        submitBtn,
      ]),
    });
  }

  /* ---------- 我的在售商品管理 ---------- */
  function renderSelling() {
    const list = ugcList();
    panel.appendChild(el("h3", { style: "margin-bottom:4px" }, ["我的在售 · " + list.length]));
    panel.appendChild(el("p", { style: "color:var(--muted);font-size:.84rem;margin-bottom:16px;" }, [
      "你在文创商城上架的原创作品。下架后商品将从商城移除，但画稿仍保留在「我的作品」中。",
    ]));

    if (!list.length) {
      panel.appendChild(emptyState("还没有在售作品，去「我的作品」里选一幅版画上架吧", "售"));
      panel.appendChild(el("button", { class: "btn btn-ghost", style: "margin-top:16px;", onclick: () => { activeTab = "works"; nav.querySelectorAll("a").forEach(x => x.classList.remove("active")); nav.children[0].classList.add("active"); renderTab(); } }, ["去我的作品上架"]));
      return;
    }

    const grid2 = el("div", { class: "grid grid-3" });
    list.forEach(it => {
      const card = el("div", { class: "card" }, [
        el("div", { style: "aspect-ratio:3/4;background:#FAF3E8;overflow:hidden;position:relative;" }, [
          it.img ? el("img", { src: it.img, alt: it.name, style: "width:100%;height:100%;object-fit:cover;" }) : null,
          el("span", { style: "position:absolute;top:8px;left:8px;background:#C0392B;color:#fff;font-size:.7rem;padding:2px 8px;border-radius:10px;" }, ["在售"]),
        ]),
        el("div", { class: "card-body" }, [
          el("div", { style: "font-weight:600;font-size:.92rem;margin-bottom:4px;" }, [it.name]),
          el("div", { style: "display:flex;justify-content:space-between;align-items:center;" }, [
            el("span", { style: "font-family:var(--f-serif);font-size:1.3rem;color:var(--cinnabar);font-weight:700;" }, ["¥" + it.price]),
            el("span", { style: "font-size:.74rem;color:var(--muted);" }, [formatDate(it.createdAt)]),
          ]),
          el("div", { style: "font-size:.78rem;color:var(--muted);margin-top:4px;" }, ["卖家：" + (it.seller || "本机创作者")]),
          el("div", { style: "display:flex;gap:6px;margin-top:10px;" }, [
            el("button", { class: "btn btn-ghost btn-sm", style: "flex:1;", onclick: () => { location.hash = "#/shop/" + it.id; } }, ["查看"]),
            el("button", { class: "btn btn-ghost btn-sm", style: "flex:1;", onclick: () => openEditModal(it) }, ["编辑"]),
            el("button", { class: "btn btn-ghost btn-sm", style: "flex:1;color:#C0392B;", onclick: () => {
              if (confirm("确定下架「" + it.name + "」？")) {
                ugcRemove(it.id);
                toast("已下架", "");
                renderTab();
              }
            } }, ["下架"]),
          ]),
        ]),
      ]);
      grid2.appendChild(card);
    });
    panel.appendChild(grid2);
  }

  /* ---------- 编辑在售商品 ---------- */
  function openEditModal(it) {
    const nameInput = el("input", { value: it.name, maxlength: "16", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;box-sizing:border-box;" });
    const priceInput = el("input", { type: "number", value: String(it.price), min: "1", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;box-sizing:border-box;" });
    const descInput = el("textarea", { rows: "3", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;resize:vertical;box-sizing:border-box;" });
    descInput.value = it.desc || "";

    const saveBtn = el("button", { class: "btn btn-cinnabar", style: "flex:1;padding:12px;" }, ["保存修改"]);
    saveBtn.addEventListener("click", () => {
      const nm = nameInput.value.trim();
      const pr = Math.max(1, Math.round(Number(priceInput.value) || 0));
      if (!nm) { toast("商品名不能为空", ""); return; }
      ugcUpdate(it.id, { name: nm, price: pr, desc: descInput.value.trim() });
      toast("已保存", "success");
      close();
      renderTab();
    });

    const close = modal({
      title: "编辑商品 · " + it.name,
      body: el("div", { style: "display:flex;flex-direction:column;gap:10px;" }, [
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["商品名称"]), nameInput,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["售价（元）"]), priceInput,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["作品简介"]), descInput,
      ]),
      footer: el("div", { style: "display:flex;gap:10px;" }, [
        el("button", { class: "btn btn-ghost", style: "flex:1;padding:12px;", onclick: () => close() }, ["取消"]),
        saveBtn,
      ]),
    });
  }

  function renderCerts() {
    const certs = store.state.certificates;
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("account.tabs.certs") + " · " + certs.length + " / " + QUIZ_TRACKS.length]));
    if (!certs.length) { panel.appendChild(emptyState(i18n.t("account.certs.empty"), "证")); return; }
    const grid2 = el("div", { class: "grid grid-3" });
    certs.forEach(c => {
      grid2.appendChild(el("a", { class: "card", href: "#/quiz/certificate/" + c.trackId, style: "text-decoration:none" }, [
        el("div", { class: "card-body" }, [
          el("div", { class: "badge badge-cinnabar", style: "margin-bottom:8px" }, [c.material]),
          el("div", { class: "card-title" }, [c.trackName]),
          el("div", { style: "font-family:var(--f-serif);font-size:2rem;color:var(--cinnabar);font-weight:900" }, [c.accuracy + "%"]),
          el("div", { style: "font-size:.8rem;color:var(--muted)" }, [c.level + "级 · " + c.date + " · " + c.certNo]),
        ]),
      ]));
    });
    panel.appendChild(grid2);
  }

  /* ---------- 定制订单辅助 ---------- */
  const CUSTOM_KEY = "qicai_custom_orders";
  const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

  function getCustomOrders() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); }
    catch (e) { return []; }
  }
  function saveCustomOrders(list) {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  }
  function isWithin3Days(ts) {
    return Date.now() - ts < THREE_DAYS;
  }
  function customStatus(o) {
    if (o.status === "refunded") return { text: i18n.t("account.custom.statusRefunded"), cls: "refunded" };
    if (o.status === "modified") return { text: i18n.t("account.custom.statusModified"), cls: "modified" };
    return { text: i18n.t("account.custom.statusMaking"), cls: "making" };
  }

  function renderCustom() {
    const orders = getCustomOrders();
    panel.appendChild(el("h3", { style: "margin-bottom:4px" }, [i18n.t("account.custom.title") + " · " + orders.length]));
    panel.appendChild(el("p", { style: "color:var(--muted);font-size:.84rem;margin-bottom:16px" }, [i18n.t("account.custom.policy")]));

    if (!orders.length) {
      panel.appendChild(emptyState(i18n.t("account.custom.empty"), "定"));
      panel.appendChild(el("a", { href: "#/customize", class: "btn btn-primary", style: "margin-top:16px" }, [i18n.t("account.custom.goCustomize")]));
      return;
    }

    const list = el("div", { class: "custom-order-list" });
    orders.forEach(o => {
      const st = customStatus(o);
      const canAction = isWithin3Days(o.createdAt) && o.status !== "refunded" && o.status !== "modified";
      const remainMs = THREE_DAYS - (Date.now() - o.createdAt);
      const remainDays = Math.max(0, Math.ceil(remainMs / (24 * 60 * 60 * 1000)));

      const card = el("div", { class: "custom-order-card" }, [
        el("div", { class: "custom-order-head" }, [
          el("div", { class: "custom-order-id" }, [o.id]),
          el("span", { class: "custom-order-badge " + st.cls }, [st.text]),
        ]),
        el("div", { class: "custom-order-body" }, [
          el("div", { class: "custom-order-preview" }, [
            (o.previewImage || o.compositeDataUrl)
              ? el("img", {
                  src: o.previewImage || o.compositeDataUrl,
                  alt: o.productName,
                  loading: "lazy",
                  style: "width:120px;height:120px;object-fit:cover;display:block",
                  onerror: "this.style.display='none';this.parentNode.innerHTML='<div class=\\'custom-order-preview-ph\\' style=\\'display:grid;place-items:center;width:100%;height:100%;background:#FAF3E8;color:#9A8266;font-size:.78rem\\'><svg width=\\'48\\' height=\\'48\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'%239A8266\\' stroke-width=\\'1.5\\'><rect x=\\'3\\' y=\\'3\\' width=\\'18\\' height=\\'18\\' rx=\\'2\\'/><circle cx=\\'9\\' cy=\\'9\\' r=\\'2\\'/><path d=\\'M21 15l-5-5L5 21\\'/></svg><br/>暂无预览</div>';",
                })
              : el("div", { class: "custom-order-preview-ph", style: "display:grid;place-items:center;width:100%;height:100%;background:#FAF3E8;color:#9A8266;font-size:.78rem" }, [
                  (() => {
                    const svg = "<svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='#9A8266' stroke-width='1.5'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='9' cy='9' r='2'/><path d='M21 15l-5-5L5 21'/></svg>";
                    const span = document.createElement("div");
                    span.innerHTML = svg + "<br/>暂无预览";
                    span.style.display = "grid";
                    span.style.placeItems = "center";
                    return span;
                  })(),
                ]),
          ]),
          el("div", { class: "custom-order-info" }, [
            el("div", { class: "custom-order-name" }, [o.productName]),
            el("div", { class: "custom-order-meta" }, [
              el("span", {}, [formatDate(o.createdAt)]),
              el("span", { class: "custom-order-dot" }, ["·"]),
              el("span", {}, [o.qty + " " + i18n.t("common.unit")]),
            ]),
            el("div", { class: "custom-order-price-row" }, [
              el("span", { class: "custom-order-unit" }, [i18n.t("customize.unitPrice") + " ¥" + o.price]),
              el("span", { class: "custom-order-total" }, [i18n.t("customize.totalPrice") + " ¥" + o.total]),
            ]),
          ]),
        ]),
        canAction
          ? el("div", { class: "custom-order-remain" }, [i18n.t("account.custom.remainDays").replace("{n}", remainDays)])
          : null,
        el("div", { class: "custom-order-actions" }, [
          canAction
            ? el("button", { class: "btn btn-ghost btn-sm", onclick: () => modifyOrder(o.id) }, [i18n.t("account.custom.modify")])
            : null,
          canAction
            ? el("button", { class: "btn btn-ghost btn-sm custom-btn-refund", onclick: () => refundOrder(o.id) }, [i18n.t("account.custom.refund")])
            : null,
          el("button", { class: "btn btn-ghost btn-sm", onclick: () => deleteCustomOrder(o.id) }, [i18n.t("account.custom.delete")]),
        ].filter(Boolean)),
      ]);
      list.appendChild(card);
    });
    panel.appendChild(list);
  }

  function refundOrder(id) {
    if (!confirm(i18n.t("account.custom.refundConfirm"))) return;
    const list = getCustomOrders();
    const o = list.find(x => x.id === id);
    if (!o) return;
    o.status = "refunded";
    o.refundedAt = Date.now();
    saveCustomOrders(list);
    toast(i18n.t("account.custom.refunded"), "success");
    renderTab();
  }

  function modifyOrder(id) {
    localStorage.setItem("qicai_custom_edit", id);
    location.hash = "#/customize";
  }

  function deleteCustomOrder(id) {
    if (!confirm(i18n.t("account.custom.deleteConfirm"))) return;
    const list = getCustomOrders().filter(x => x.id !== id);
    saveCustomOrders(list);
    toast(i18n.t("account.custom.deleted"), "");
    renderTab();
  }

  function renderOrders() {
    const orders = store.state.orders;
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, ["购买记录" + " · " + orders.length]));
    if (!orders.length) {
      panel.appendChild(emptyState("暂无购买记录", "购"));
      return;
    }
    const list = el("div", { class: "order-list" });
    orders.forEach((o, idx) => {
      const itemCount = o.items.reduce((n, it) => n + it.qty, 0);
      const card = el("div", { class: "order-card" }, [
        el("div", { class: "order-card-head" }, [
          el("div", { class: "order-card-id" }, ["订单号 " + o.id]),
          el("div", { class: "order-card-status" }, [
            el("span", { class: "order-status-badge" + (idx === 0 ? " paid" : "") }, [idx === 0 ? "已支付" : "已完成"]),
          ]),
        ]),
        el("div", { class: "order-card-body" }, [
          el("div", { class: "order-card-meta" }, [
            el("span", {}, [formatDate(o.createdAt)]),
            el("span", { class: "order-card-dot" }, [""]),
            el("span", {}, [itemCount + " 件商品"]),
          ]),
          el("div", { class: "order-card-items" }, o.items.map(it =>
            el("div", { class: "order-card-item" }, [
              el("span", { class: "order-card-item-name" }, [(i18n.lang === 'en' && it.enName ? it.enName : it.name)]),
              el("span", { class: "order-card-item-qty" }, ["x" + it.qty]),
              el("span", { class: "order-card-item-price" }, ["¥" + (it.price * it.qty)]),
            ])
          )),
        ]),
        el("div", { class: "order-card-foot" }, [
          el("div", { class: "order-card-total-label" }, ["合计"]),
          el("div", { class: "order-card-total" }, ["¥" + o.total]),
        ]),
        el("div", { class: "order-card-addr" }, [
          el("span", { class: "order-card-addr-ico" }, ["址"]),
          el("span", {}, [o.address + "  ·  " + o.name + "  ·  " + o.phone]),
        ]),
        el("div", { class: "order-card-actions" }, [
          el("button", { class: "btn btn-ghost btn-sm", onclick: () => {
            // 再次购买：将商品加入购物车
            o.items.forEach(it => store.addToCart(it.id, it.qty));
            toast("已添加至购物车", "success");
            setTimeout(() => { location.hash = "#/shop/cart"; }, 300);
          } }, ["再次购买"]),
          el("button", { class: "btn btn-ghost btn-sm", onclick: () => {
            if (confirm("确定删除此订单记录？（仅删除本地记录，不影响实际订单）")) {
              // 从 orders 中移除
              store.state.orders = store.state.orders.filter(x => x.id !== o.id);
              localStorage.setItem("qcy_archive_v1", JSON.stringify(store.state));
              toast("订单已删除", "");
              renderTab();
            }
          } }, ["删除记录"]),
        ]),
      ]);
      list.appendChild(card);
    });
    panel.appendChild(list);
  }

  function renderStudy() {
    const stats = store.state.quizStats;
    const mastery = Math.round(Object.values(stats.best).reduce((a, b) => a + b, 0) / (QUIZ_TRACKS.length * 100) * 100) || 0;
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("account.tabs.study")]));
    const grid2 = el("div", { class: "grid grid-3" }, [
      statCard(i18n.t("account.study.challenges"), String(stats.challenges)),
      statCard(i18n.t("account.study.mastery"), mastery + "%"),
      statCard(i18n.t("account.study.bestRate"), Object.keys(stats.best).length + " / " + QUIZ_TRACKS.length + " 赛道"),
    ]);
    panel.appendChild(grid2);
    // 各赛道最佳
    panel.appendChild(el("h4", { style: "margin:24px 0 12px" }, ["各赛道最佳正确率"]));
    const list = el("div", { class: "grid grid-2" });
    QUIZ_TRACKS.forEach(t => {
      const best = stats.best[t.id] || 0;
      list.appendChild(el("div", { style: "padding:14px;background:var(--paper);border:1px solid var(--line);border-radius:var(--r-md)" }, [
        el("div", { style: "display:flex;justify-content:space-between;margin-bottom:6px" }, [
          el("span", { style: "font-weight:600" }, [t.ico + " " + (i18n.lang === 'en' ? t.en : t.name)]),
          el("span", { style: "color:" + (best >= 60 ? "var(--pine)" : "var(--cinnabar)") + ";font-weight:700" }, [best + "%"]),
        ]),
        el("div", { style: "height:6px;background:var(--paper-deep);border-radius:3px;overflow:hidden" }, [
          el("div", { style: "width:" + best + "%;height:100%;background:" + (best >= 60 ? "var(--pine)" : "var(--cinnabar)") }),
        ]),
      ]));
    });
    panel.appendChild(list);
    // 错题本
    if (stats.wrongIds.length) {
      panel.appendChild(el("h4", { style: "margin:24px 0 12px" }, [i18n.t("account.study.wrong") + " · " + stats.wrongIds.length]));
      const wrong = el("div", { style: "display:flex;flex-direction:column;gap:10px" });
      stats.wrongIds.slice(0, 10).forEach(w => {
        wrong.appendChild(el("div", { style: "padding:12px 14px;background:rgba(139, 0, 0,.06);border-left:3px solid var(--cinnabar);border-radius:0 var(--r-md) var(--r-md) 0;font-size:.86rem" }, [
          el("div", { style: "font-weight:600;margin-bottom:4px" }, [w.q]),
          el("div", { style: "color:var(--cinnabar)" }, ["你答:" + w.your]),
          el("div", { style: "color:var(--pine)" }, ["正确:" + w.right]),
        ]));
      });
      panel.appendChild(wrong);
    }
  }

  function renderKnowledge() {
    const cards = store.state.knowledgeCards;
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("account.tabs.knowledge") + " · " + cards.length]));
    if (!cards.length) { panel.appendChild(emptyState(i18n.t("account.knowledge.empty"), "册")); return; }
    cards.forEach(c => {
      panel.appendChild(el("div", { class: "card", style: "margin-bottom:12px" }, [
        el("div", { class: "card-body" }, [
          el("div", { style: "font-weight:600;color:var(--brown);margin-bottom:6px" }, ["Q: " + c.q]),
          el("div", { style: "font-size:.88rem;color:var(--muted);line-height:1.7;white-space:pre-wrap" }, [c.a]),
          c.sources?.length ? el("div", { style: "font-size:.76rem;color:var(--ochre);margin-top:8px" }, [i18n.t("guide.sources") + ": " + c.sources.join(" · ")]) : null,
          el("div", { style: "font-size:.74rem;color:var(--muted);margin-top:6px" }, [formatDate(c.createdAt)]),
        ].filter(Boolean)),
      ]));
    });
  }

  /* ---------- 我的收藏：展厅作品 + 商城商品 + 知识图鉴 ---------- */
  function renderFavorites() {
    const fav = store.state.favorites || {};
    const artIds = fav.artworks || [];
    const shopIds = fav.shop || [];
    const kbIds = fav.knowledge || [];
    const total = artIds.length + shopIds.length + kbIds.length;

    panel.appendChild(el("h3", { style: "margin-bottom:4px" }, ["我的收藏 · " + total]));
    panel.appendChild(el("p", { style: "color:var(--muted);font-size:.84rem;margin-bottom:20px;" }, ["在展厅、商城、知识图鉴中点 ☆ 收藏的内容都会聚合在这里。"]));

    if (!total) {
      panel.appendChild(emptyState("还没有收藏，去展厅或商城逛逛吧", "藏"));
      return;
    }

    // 1) 展厅作品
    if (artIds.length) {
      panel.appendChild(el("h4", { style: "margin:18px 0 10px;color:var(--brown);font-size:1rem;" }, ["🖼 数字展厅作品 · " + artIds.length]));
      const g = el("div", { class: "grid grid-4" });
      artIds.forEach(id => {
        const a = ARTWORKS.find(x => x.id === id);
        if (!a) return;
        g.appendChild(el("a", { class: "card", href: "#/gallery/" + a.id, style: "text-decoration:none;color:inherit;" }, [
          el("div", { style: "aspect-ratio:3/4;overflow:hidden;background:#FAF3E8;" }, [
            el("img", { src: a.img, alt: a.name, style: "width:100%;height:100%;object-fit:cover;" }),
          ]),
          el("div", { class: "card-body", style: "padding:10px;" }, [
            el("div", { style: "font-size:.86rem;font-weight:600;" }, [a.name]),
            el("div", { style: "font-size:.74rem;color:var(--muted);" }, [a.artist + " · " + a.year]),
          ]),
        ]));
      });
      panel.appendChild(g);
    }

    // 2) 商城商品
    if (shopIds.length) {
      panel.appendChild(el("h4", { style: "margin:24px 0 10px;color:var(--brown);font-size:1rem;" }, ["🛍 商城商品 · " + shopIds.length]));
      const g = el("div", { class: "grid grid-4" });
      shopIds.forEach(id => {
        const s = SHOP_ITEMS.find(x => x.id === id);
        if (!s) return;
        g.appendChild(el("a", { class: "card", href: "#/shop/" + s.id, style: "text-decoration:none;color:inherit;" }, [
          el("div", { style: "aspect-ratio:1;overflow:hidden;background:#FAF3E8;" }, [
            el("img", { src: s.img, alt: s.name, style: "width:100%;height:100%;object-fit:cover;" }),
          ]),
          el("div", { class: "card-body", style: "padding:10px;" }, [
            el("div", { style: "font-size:.86rem;font-weight:600;" }, [s.name]),
            el("div", { style: "font-family:var(--f-serif);color:var(--cinnabar);font-weight:700;" }, ["¥" + s.price]),
          ]),
        ]));
      });
      panel.appendChild(g);
    }

    // 3) 知识图鉴
    if (kbIds.length) {
      panel.appendChild(el("h4", { style: "margin:24px 0 10px;color:var(--brown);font-size:1rem;" }, ["📖 问画知识图鉴 · " + kbIds.length]));
      const g = el("div", { class: "grid grid-2" });
      kbIds.forEach(id => {
        const k = KNOWLEDGE_BASE.find(x => x.id === id);
        if (!k) return;
        g.appendChild(el("div", { class: "card" }, [
          el("div", { class: "card-body" }, [
            el("div", { style: "font-weight:600;color:var(--brown);margin-bottom:6px;" }, [k.title]),
            el("div", { style: "font-size:.84rem;color:var(--muted);line-height:1.6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;" }, [k.passage]),
          ]),
        ]));
      });
      panel.appendChild(g);
    }
  }

  function renderProfile() {
    panel.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("account.tabs.profile")]));
    panel.appendChild(el("div", { class: "field" }, [
      el("label", {}, [i18n.t("account.nickname")]),
      el("input", { value: profile.nickname, onchange: e => { store.setProfile({ nickname: e.target.value.trim() }); toast(i18n.t("toast.saved"), "success"); } }),
    ]));
    panel.appendChild(el("div", { class: "badge", style: "display:block;margin-top:16px;background:rgba(139, 0, 0,.1);color:var(--cinnabar-dk)" }, ["提示 · " + i18n.t("account.dataNotice")]));
    // 浏览历史
    const hist = store.state.browseHistory;
    if (hist.length) {
      panel.appendChild(el("h4", { style: "margin:24px 0 12px" }, ["最近浏览"]));
      const list = el("div", { style: "display:flex;flex-direction:column;gap:6px" });
      hist.slice(0, 10).forEach(h => {
        const href = h.type === "artwork" ? "#/gallery/" + h.id : h.type === "person" ? "#/heritage?person=" + h.id : h.type === "shop" ? "#/shop/" + h.id : "#";
        list.appendChild(el("a", { href, style: "display:flex;justify-content:space-between;padding:8px 12px;background:var(--paper);border-radius:var(--r-sm);font-size:.86rem" }, [
          el("span", {}, [h.name]),
          el("span", { style: "color:var(--muted);font-size:.76rem" }, [formatDate(h.at)]),
        ]));
      });
      panel.appendChild(list);
    }
  }

  function statCard(label, value) {
    return el("div", { class: "card" }, [el("div", { class: "card-body", style: "text-align:center" }, [
      el("div", { style: "font-family:var(--f-serif);font-size:2.2rem;color:var(--cinnabar);font-weight:900" }, [value]),
      el("div", { style: "font-size:.8rem;color:var(--muted)" }, [label]),
    ])]);
  }

  function openAvatarPicker() {
    const body = el("div", {}, [
      el("div", { style: "margin-bottom:12px;font-weight:600" }, ["选择字"]),
      el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px" }, AVATAR_CHARS.map(ch => {
        const b = el("button", { class: "tool-btn" + (profile.avatar === ch ? " active" : ""), onclick: () => { store.setProfile({ avatar: ch }); avatar.textContent = ch; modalClose.close(); } }, [ch]);
        return b;
      })),
      el("div", { style: "margin-bottom:12px;font-weight:600" }, ["选择颜色"]),
      el("div", { style: "display:flex;gap:10px;flex-wrap:wrap" }, AVATAR_COLORS.map(c => {
        const b = el("button", { class: "color-swatch" + (profile.avatarColor === c ? " active" : ""), style: "background:" + c, onclick: () => { store.setProfile({ avatarColor: c }); avatar.style.background = c; modalClose.close(); } });
        return b;
      })),
    ]);
    const modalClose = modal({ title: i18n.t("account.avatar"), body });
  }

  renderTab();
  return sec;
}
