/* 结算页 */
import { SHOP_ITEMS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, toast } from "../ui.js";
import { store } from "../store.js";
import { ugcList } from "../ugc.js";

function findItem(id) {
  return SHOP_ITEMS.find(s => s.id === id) || ugcList().find(s => s.id === id);
}

export default function checkout() {
  // 判断数据来源：buyNow 或购物车
  const buyNow = store.state.buyNow;
  let items;

  if (buyNow) {
    // 立即购买：使用 buyNow 数据
    items = [{
      id: buyNow.id,
      qty: buyNow.qty,
      item: findItem(buyNow.id)
    }].filter(c => c.item);
  } else {
    // 购物车结算
    items = store.state.cart.map(c => ({
      ...c,
      item: findItem(c.id)
    })).filter(c => c.item);
  }

  const total = items.reduce((sum, c) => sum + c.item.price * c.qty, 0);

  const sec = el("section", { class: "section checkout-section" });

  // 头部
  const head = el("div", { class: "cart-head" }, [
    el("div", { class: "container" }, [
      el("a", { class: "cart-back", href: "#/shop" }, [i18n.t('checkout.backShop')]),
      el("div", { class: "cart-title-wrap" }, [
        el("h1", { class: "cart-title" }, buyNow ? [i18n.t('checkout.title')] : [i18n.t("checkout.title")]),
        buyNow ? el("span", { class: "cart-count" }, [i18n.t("checkout.singlePay")]) : el("span", { class: "cart-count" }, [items.length + " 件商品"]),
      ]),
    ]),
  ]);
  sec.appendChild(head);

  const container = el("div", { class: "container checkout-container" });

  if (!items.length) {
    container.appendChild(el("div", { class: "cart-empty" }, [
      el("h3", {}, [i18n.t('checkout.noItems')]),
      el("p", {}, [i18n.t('checkout.shopHint')]),
      el("a", { class: "shop-btn shop-btn-buy", style: "margin-top:16px", href: "#/shop" }, [i18n.t('checkout.backShop')]),
    ]));
    sec.appendChild(container);
    return sec;
  }

  const grid = el("div", { class: "checkout-grid" });

  // 左侧：收货信息 + 支付方式
  const leftCol = el("div", { class: "checkout-left" });

  // 收货信息卡片
  const shippingCard = el("div", { class: "checkout-card" }, [
    el("h3", { class: "checkout-card-title", "data-ico": "收" }, ["收货信息"]),
  ]);

  const nameInput = el("input", {
    class: "checkout-input",
    id: "ck-name",
    placeholder: i18n.t("shop.checkout.name"),
    autocomplete: "name"
  });
  shippingCard.appendChild(field("姓名", nameInput, "请输入收货人姓名", null, "人"));

  const phoneInput = el("input", {
    class: "checkout-input",
    id: "ck-phone",
    type: "tel",
    placeholder: i18n.t("shop.checkout.phone"),
    autocomplete: "tel"
  });
  shippingCard.appendChild(field("手机号", phoneInput, "请输入 11 位手机号", /^1\d{10}$/, "话"));

  const addrInput = el("textarea", {
    class: "checkout-textarea",
    id: "ck-addr",
    placeholder: i18n.t("shop.checkout.address"),
    rows: "3",
    autocomplete: "street-address"
  });
  shippingCard.appendChild(field("收货地址", addrInput, "请输入详细地址", null, "址"));

  leftCol.appendChild(shippingCard);

  // 支付方式卡片
  const payCard = el("div", { class: "checkout-card" }, [
    el("h3", { class: "checkout-card-title", "data-ico": "付" }, ["支付方式"]),
  ]);

  const payWrap = el("div", { class: "checkout-pay-wrap" });
  let payMethod = "支付宝";
  const payOptions = [
    { name: "支付宝", active: true },
    { name: "微信支付", active: false },
    { name: "银行卡", active: false },
  ];
  payOptions.forEach((opt, i) => {
    const btn = el("button", {
      class: "checkout-pay-opt" + (opt.active ? " active" : ""),
      type: "button",
      onclick: () => {
        payWrap.querySelectorAll(".checkout-pay-opt").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        payMethod = opt.name;
      }
    }, [
      el("span", { class: "pay-radio" + (opt.active ? " checked" : "") }, [""]),
      el("span", {}, [opt.name]),
      opt.active ? el("span", { class: "pay-check" }, ["选"]) : null,
    ]);
    payWrap.appendChild(btn);
  });
  payCard.appendChild(payWrap);
  payCard.appendChild(el("div", { class: "checkout-notice" }, [
    "演示模式：点击提交不会实际扣款",
  ]));

  leftCol.appendChild(payCard);
  grid.appendChild(leftCol);

  // 右侧：订单详情
  const rightCol = el("div", { class: "checkout-right" });

  const detailCard = el("div", { class: "checkout-card checkout-card-dark" }, [
    el("h3", { class: "checkout-card-title light" }, ["订单详情"]),
  ]);

  items.forEach(it => {
    detailCard.appendChild(el("div", { class: "checkout-item" }, [
      el("img", { class: "checkout-item-img", src: it.item.img, alt: (i18n.lang === 'en' && it.item.enName ? it.item.enName : it.item.name) }),
      el("div", { class: "checkout-item-info" }, [
        el("div", { class: "checkout-item-name" }, [(i18n.lang === 'en' && it.item.enName ? it.item.enName : it.item.name)]),
        el("div", { class: "checkout-item-qty" }, ["x" + it.qty]),
      ]),
      el("div", { class: "checkout-item-price" }, ["¥" + (it.item.price * it.qty)]),
    ]));
  });

  detailCard.appendChild(el("div", { class: "checkout-summary-row" }, [
    el("span", {}, ["小计"]),
    el("span", {}, ["¥" + total]),
  ]));
  detailCard.appendChild(el("div", { class: "checkout-summary-row" }, [
    el("span", {}, ["运费"]),
    el("span", { class: "checkout-free" }, ["免运费"]),
  ]));
  detailCard.appendChild(el("div", { class: "checkout-summary-total" }, [
    el("span", {}, ["应付"]),
    el("span", { class: "checkout-total" }, ["¥" + total]),
  ]));

  // 提交按钮
  const submitBtn = el("button", {
    class: "shop-btn shop-btn-buy checkout-submit-btn",
    id: "ck-submit"
  }, ["提交订单"]);

  submitBtn.addEventListener("click", () => {
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const addr = addrInput.value.trim();

    if (!name) { toast("请填写收货人姓名", "error"); nameInput.focus(); return; }
    if (!/^1\d{10}$/.test(phone)) { toast("手机号格式不符", "error"); phoneInput.focus(); return; }
    if (!addr || addr.length < 5) { toast("请填写详细地址", "error"); addrInput.focus(); return; }

    const order = store.addOrder({
      items: items.map(c => ({
        id: c.id,
        name: (i18n.lang === 'en' && c.item.enName ? c.item.enName : c.item.name),
        price: c.item.price,
        qty: c.qty
      })),
      total,
      name,
      phone,
      address: addr,
      pay: payMethod,
    });

    // 清除 buyNow 上下文
    store.clearBuyNow();

    setTimeout(() => {
      location.hash = "#/shop/success/" + order.id;
    }, 100);
  });

  detailCard.appendChild(submitBtn);
  rightCol.appendChild(detailCard);
  grid.appendChild(rightCol);

  container.appendChild(grid);
  sec.appendChild(container);

  function field(label, input, hint, pattern, ico) {
    const wrap = el("div", { class: "checkout-field" }, [
      el("label", { class: "checkout-label", "data-ico": ico || "" }, [label]),
      input,
      el("div", { class: "checkout-hint", style: pattern ? "display:none" : "" }, [hint || ""]),
    ]);
    input.addEventListener("input", () => {
      const v = input.value.trim();
      let err = false;
      if (!v) err = false;
      else if (pattern && !pattern.test(v)) {
        err = true;
        wrap.querySelector(".checkout-hint").textContent = hint + " 格式不符";
        wrap.querySelector(".checkout-hint").style.color = "var(--cinnabar)";
        wrap.querySelector(".checkout-hint").style.display = "";
      } else {
        wrap.querySelector(".checkout-hint").style.display = "none";
      }
      input.classList.toggle("invalid", err);
    });
    return wrap;
  }

  return sec;
}
