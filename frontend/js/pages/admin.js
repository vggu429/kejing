/* 管理后台 — 与公开网站完全隔离
   独立管理员账号 / 密码 / 图形验证码 / Bearer 会话 / 登录失败锁定 / 两小时会话
   公开端 localStorage 与后台 PostgreSQL 数据不混为一套用户体系。
   此处为前端隔离演示,真实后台应由服务端实现。
*/
import { i18n } from "../i18n.js";
import { el, toast } from "../ui.js";

const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";
const SESSION_KEY = "qcy_admin_session";
const FAIL_KEY = "qcy_admin_fail";
const LOCK_TIME = 60_000; // 演示锁定 60s
const SESSION_TTL = 2 * 60 * 60 * 1000; // 两小时

function isLoggedIn() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (!s) return false;
    if (Date.now() - s.at > SESSION_TTL) { sessionStorage.removeItem(SESSION_KEY); return false; }
    return !!s.token;
  } catch { return false; }
}

export default function admin() {
  if (isLoggedIn()) return adminDashboard();
  return adminLogin();
}

function adminLogin() {
  const wrap = el("div", { class: "admin-login" });
  const box = el("div", { class: "box" });
  box.appendChild(el("div", { style: "text-align:center;margin-bottom:8px" }, [
    el("div", { class: "brand-seal", style: "margin:0 auto 12px;width:48px;height:48px;font-size:1.4rem" }, ["管"]),
  ]));
  box.appendChild(el("h2", { style: "text-align:center" }, [i18n.t("admin.title")]));
  box.appendChild(el("p", { class: "sub" }, [i18n.t("admin.sub")]));

  const failInfo = JSON.parse(localStorage.getItem(FAIL_KEY) || '{"count":0,"lockUntil":0}');
  const locked = Date.now() < failInfo.lockUntil;
  if (locked) {
    box.appendChild(el("div", { class: "badge badge-cinnabar", style: "display:block;margin-bottom:16px;text-align:center" }, ["已封禁 · " + i18n.t("admin.locked") + " (" + Math.ceil((failInfo.lockUntil - Date.now()) / 1000) + "s)"]));
  }

  const form = el("form", { onsubmit: e => e.preventDefault() });
  const userInp = el("input", { id: "ad-user", autocomplete: "off", disabled: locked });
  const passInp = el("input", { id: "ad-pass", type: "password", autocomplete: "off", disabled: locked });
  form.appendChild(el("div", { class: "field" }, [el("label", {}, [i18n.t("admin.user")]), userInp]));
  form.appendChild(el("div", { class: "field" }, [el("label", {}, [i18n.t("admin.pass")]), passInp]));

  // 图形验证码
  let captchaCode = "";
  const captchaCanvas = el("canvas", { width: "120", height: "40", title: "", style: "cursor:pointer" });
  captchaCanvas.addEventListener("click", () => { captchaCode = drawCaptcha(captchaCanvas); });
  const capInp = el("input", { id: "ad-cap", style: "flex:1", autocomplete: "off", disabled: locked });
  form.appendChild(el("div", { class: "field" }, [
    el("label", {}, [i18n.t("admin.captcha")]),
    el("div", { class: "captcha-box" }, [capInp, captchaCanvas]),
  ]));
  const loginBtn = el("button", { class: "btn btn-primary btn-block", id: "ad-login", disabled: locked }, [i18n.t("admin.login")]);
  loginBtn.addEventListener("click", () => {
    const u = userInp.value.trim();
    const p = passInp.value;
    const c = capInp.value.trim().toLowerCase();
    if (!u || !p || !c) { toast("", "error"); return; }
    if (c !== captchaCode.toLowerCase()) { toast(i18n.t('admin.captchaWrong'), "error"); captchaCode = drawCaptcha(captchaCanvas); return; }
    if (u === ADMIN_USER && p === ADMIN_PASS) {
      localStorage.removeItem(FAIL_KEY);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: "bearer-" + Date.now().toString(36), at: Date.now(), user: u }));
      toast(i18n.t('admin.loginOk'), "success");
      setTimeout(() => rerender(), 300);
    } else {
      failInfo.count = (failInfo.count || 0) + 1;
      if (failInfo.count >= 5) { failInfo.lockUntil = Date.now() + LOCK_TIME; failInfo.count = 0; toast(i18n.t("admin.locked"), "error"); }
      else { toast(" (" + failInfo.count + "/5)", "error"); }
      localStorage.setItem(FAIL_KEY, JSON.stringify(failInfo));
      captchaCode = drawCaptcha(captchaCanvas);
      capInp.value = "";
    }
  });
  form.appendChild(loginBtn);
  form.appendChild(el("div", { class: "hint", style: "text-align:center;margin-top:10px" }, [i18n.t("admin.hint")]));
  form.appendChild(el("div", { style: "margin-top:16px;text-align:center" }, [
    el("a", { href: "#/", style: "color:var(--muted);font-size:.84rem" }, [i18n.t("admin.backPublic")]),
  ]));
  box.appendChild(form);
  wrap.appendChild(box);

  captchaCode = drawCaptcha(captchaCanvas);

  return wrap;
}

function drawCaptcha(canvas) {
  const ctx = canvas.getContext("2d");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  ctx.fillStyle = "#EDE6D6";
  ctx.fillRect(0, 0, 120, 40);
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = "rgba(46,36,30,.15)";
    ctx.beginPath(); ctx.moveTo(Math.random() * 120, Math.random() * 40); ctx.lineTo(Math.random() * 120, Math.random() * 40); ctx.stroke();
  }
  ctx.font = "bold 22px 'Noto Serif SC', serif";
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ["#8B0000", "#7B4A2C", "#4A7C59", "#2E5C8A"][i];
    ctx.save();
    ctx.translate(20 + i * 26, 28);
    ctx.rotate((Math.random() - 0.5) * 0.5);
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }
  return code;
}

function adminDashboard() {
  const wrap = el("div", { style: "min-height:100dvh;background:var(--paper);padding:24px" });
  wrap.appendChild(el("div", { style: "max-width:1200px;margin:0 auto" }, [
    el("div", { style: "display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px" }, [
      el("div", {}, [
        el("h1", { style: "margin:0" }, [i18n.t("admin.title")]),
        el("div", { style: "color:var(--muted);font-size:.86rem" }, ["已登录 · 会话 2 小时 · Bearer"]),
      ]),
      el("div", { style: "display:flex;gap:8px" }, [
        el("a", { class: "btn btn-ghost btn-sm", href: "#/" }, ["公开站点"]),
        el("button", { class: "btn btn-ghost btn-sm", onclick: () => { sessionStorage.removeItem(SESSION_KEY); toast("已退出(前端演示)", ""); rerender(); } }, ["退出"]),
      ]),
    ]),
    el("div", { class: "badge", style: "display:block;margin-bottom:20px;background:rgba(139, 0, 0,.1);color:var(--cinnabar-dk)" }, ["提示 · 演示后台：公开端 localStorage 数据与后台 PostgreSQL 数据不混为一套用户体系。真实后台功能应由服务端实现。"]),
  ]));

  // 仪表盘(演示数据)
  const stats = [
    ["公开端访客(本机)", "1"],
    ["本地作品", String(JSON.parse(localStorage.getItem("qcy_archive_v1") || "{}").works?.length || 0)],
    ["本地证书", String(JSON.parse(localStorage.getItem("qcy_archive_v1") || "{}").certificates?.length || 0)],
    ["本地订单", String(JSON.parse(localStorage.getItem("qcy_archive_v1") || "{}").orders?.length || 0)],
  ];
  const dash = el("div", { style: "max-width:1200px;margin:0 auto" });
  dash.appendChild(el("div", { class: "grid grid-4", style: "margin-bottom:24px" }, stats.map(([k, v]) => el("div", { class: "card" }, [el("div", { class: "card-body", style: "text-align:center" }, [
    el("div", { style: "font-family:var(--f-serif);font-size:2rem;color:var(--cinnabar);font-weight:900" }, [v]),
    el("div", { style: "font-size:.8rem;color:var(--muted)" }, [k]),
  ])]))));

  dash.appendChild(el("div", { class: "card", style: "padding:24px" }, [
    el("h3", { style: "margin-bottom:16px" }, ["后台功能清单(演示)"]),
    el("div", { style: "display:grid;grid-template-columns:repeat(2,1fr);gap:10px;font-size:.88rem" }, [
      "数据仪表盘", "用户统计", "登录趋势", "登录日志筛选和分页", "用户搜索和分组", "用户详情", "证书与作品记录", "普通用户启用和禁用", "管理员及演示账号保护", "服务端退出撤销", "两小时会话", "登录失败锁定",
    ].map(f => el("div", { style: "padding:10px 12px;background:var(--paper);border-radius:var(--r-sm);display:flex;align-items:center;gap:8px" }, [el("span", { style: "color:var(--pine);font-family:var(--f-serif);font-weight:700" }, ["已"]), f])),
    ),
  ]));
  wrap.appendChild(dash);
  return wrap;
}

function rerender() {
  const main = document.getElementById("app-main");
  while (main.firstChild) main.removeChild(main.firstChild);
  main.appendChild(admin());
}
