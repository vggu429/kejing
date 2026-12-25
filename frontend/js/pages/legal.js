/* 隐私说明 / 体验条款 */
import { i18n } from "../i18n.js";
import { el } from "../ui.js";

export default function legal() {
  const isPrivacy = location.hash.includes("/privacy");
  const key = isPrivacy ? "privacy" : "terms";
  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container", style: "max-width:780px" });
  container.appendChild(el("div", { style: "margin-bottom:20px" }, [
    el("a", { href: "#/", style: "color:var(--ochre);font-size:.86rem" }, [i18n.t("nav.home")]),
    el("span", { style: "margin:0 6px;color:var(--muted)" }, ["›"]),
    el("span", { style: "color:var(--muted);font-size:.86rem" }, [i18n.t(key + ".title")]),
  ]));
  container.appendChild(el("div", { class: "section-title" }, [
    el("span", { class: "eyebrow" }, [isPrivacy ? "PRIVACY" : "TERMS"]),
    el("h1", {}, [i18n.t(key + ".title")]),
    el("p", { style: "color:var(--muted);margin-top:8px" }, [i18n.t(key + ".sub")]),
  ]));

  if (isPrivacy) {
    const items = [
      [i18n.t('legal.guestAsUser'), "本平台采用'游客即用户'原则,不要求注册或登录,不收集身份信息。所有数据保存在当前浏览器 localStorage 中。"],
      [i18n.t('legal.localScope'), i18n.t("legal.localScopeBody")],
      [i18n.t("legal.noSync"), i18n.t("legal.noSyncBody")],
      [i18n.t("legal.camMic"), i18n.t("legal.camMicBody")],
      [i18n.t('legal.labelAIQa'), i18n.t('legal.aiQaBody')],
      ["不连接真实支付", "商城为文化体验流程,不连接真实支付、扣款、物流和发货。订单仅生成本机回执。"],
      ["反馈", "用户反馈仅生成本机回执,不会提交到远程客服工单。"],
      ["第三方资源", "页面可能加载字体、图片等第三方静态资源,这些资源由其各自服务方按其隐私政策处理。"],
    ];
    items.forEach(([t, c]) => {
      container.appendChild(el("h3", { style: "margin:24px 0 8px;display:flex;align-items:center;gap:10px" }, [el("span", { style: "width:4px;height:18px;background:var(--cinnabar);border-radius:2px" }), t]));
      container.appendChild(el("p", { style: "color:var(--muted);line-height:1.85" }, [c]));
    });
  } else {
    const items = [
      ["文化体验性质", "本平台为綦江农民版画非遗数字文化体验平台,所有商城交易为文化消费体验,不构成真实商品买卖合同。"],
      ["不真实扣款", "文创商城不连接真实支付、扣款、物流和发货。订单成功页仅为体验流程回执,不产生任何法律效力。"],
      ["内容真实性", "所有历史、年代、人物、工艺和出处基于公开资料整理,标注'艺术化演绎'的传承人肖像并非本人档案照。数字模型不宣称为文物实物扫描。"],
      ["数据归属", "您在本平台产生的所有数据(作品、证书、收藏等)保存在您的浏览器本地,您拥有完全控制权,可随时清除。"],
      ["管理后台隔离", "/admin/* 与公开游客体验完全隔离,使用独立管理员账号体系,公开端 localStorage 与后台数据库不混为一套用户体系。"],
      ["知识产权", "綦江农民版画相关历史资料、传承人信息归属相应权利人。平台技术实现与设计归项目方所有。"],
      ["免责", "因浏览器、网络、WebGL 等技术限制导致的功能不可用,平台已提供静态替代与降级方案,但不保证所有环境完全一致。"],
      ["条款变更", "本条款可能根据平台发展进行调整,以最新公示版本为准。"],
    ];
    items.forEach(([t, c]) => {
      container.appendChild(el("h3", { style: "margin:24px 0 8px;display:flex;align-items:center;gap:10px" }, [el("span", { style: "width:4px;height:18px;background:var(--cinnabar);border-radius:2px" }), t]));
      container.appendChild(el("p", { style: "color:var(--muted);line-height:1.85" }, [c]));
    });
  }

  container.appendChild(el("div", { class: "badge", style: "display:block;margin-top:32px;text-align:center" }, ["最后更新:" + new Date().toISOString().slice(0, 10)]));
  sec.appendChild(container);
  return sec;
}
