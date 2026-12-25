/* 订单成功页 */
import { i18n } from "../i18n.js";
import { el, toast } from "../ui.js";
import { store } from "../store.js";

export default function orderSuccess({ orderId }) {
  const order = store.state.orders.find(o => o.id === orderId);
  const sec = el("section", { class: "section success-section" });
  const container = el("div", { class: "container success-container" });

  // 成功图标
  const checkCircle = el("div", { class: "success-check" }, [
    el("div", { class: "success-check-inner" }, [""]),
    el("svg", {
      class: "success-check-svg",
      viewBox: "0 0 52 52",
      width: "52",
      height: "52"
    }, [
      el("circle", {
        class: "success-check-circle",
        cx: "26",
        cy: "26",
        r: "25",
        fill: "none"
      }),
      el("path", {
        class: "success-check-mark",
        d: "M14.1 27.2 l8.5 8.5 15.3-15.3",
        fill: "none"
      }),
    ]),
  ]);

  // 主标题
  const title = el("h1", { class: "success-title" }, [i18n.t('order.titleOk')]);
  const desc = el("p", { class: "success-desc" }, [
    i18n.t('order.successBody')
  ]);

  // 订单信息卡
  let orderCard = null;
  if (order) {
    const itemCount = order.items.reduce((n, it) => n + it.qty, 0);
    orderCard = el("div", { class: "success-card" }, [
      el("div", { class: "success-card-row" }, [
        el("span", { class: "success-card-label", "data-ico": "单" }, [i18n.t('order.orderNo')]),
        el("span", { class: "success-card-value" }, [order.id]),
        el("span", { class: "success-card-badge" }, [i18n.t('order.experience')]),
      ]),
      el("div", { class: "success-card-row" }, [
        el("span", { class: "success-card-label", "data-ico": "人" }, [i18n.t('order.receiver')]),
        el("span", {}, [order.name + "  " + order.phone]),
      ]),
      el("div", { class: "success-card-row" }, [
        el("span", { class: "success-card-label", "data-ico": "品" }, ["商品"]),
        el("span", {}, [itemCount + " 件"]),
      ]),
      el("div", { class: "success-card-row total" }, [
        el("span", { class: "success-card-label", "data-ico": "金" }, ["合计"]),
        el("span", { class: "success-card-amount" }, ["¥" + order.total]),
      ]),
      el("div", { class: "success-card-row" }, [
        el("span", { class: "success-card-label", "data-ico": "址" }, ["收货地址"]),
        el("span", { class: "success-card-address" }, [order.address]),
      ]),
    ]);
  }

  // 操作按钮
  const actions = el("div", { class: "success-actions" }, [
    el("button", { class: "shop-btn shop-btn-buy", onclick: () => {
      location.hash = "#/shop";
    } }, ["继续购物"]),
    el("button", { class: "shop-btn shop-btn-outline", onclick: () => {
      location.hash = "#/account";
    } }, ["查看我的记录"]),
    el("button", { class: "shop-btn shop-btn-ghost", onclick: () => {
      location.hash = "#/";
    } }, ["回到首页"]),
  ]);

  const wrapper = el("div", { class: "success-wrapper" }, [
    checkCircle,
    title,
    desc,
    orderCard,
    actions,
  ].filter(Boolean));

  container.appendChild(wrapper);
  sec.appendChild(container);
  return sec;
}
