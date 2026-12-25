/* ============================================================
   main.js — 应用入口
   注册路由、构建外壳、初始化
   ============================================================ */

import { initRouter, define } from "./router.js?v=2";
import { buildHeader, buildFooter, refreshI18n } from "./shell.js?v=6";
import { i18n } from "./i18n.js?v=11";
import { auth } from "./auth.js";

// 注册路由(懒加载)
define("/", () => import("./pages/home.js?v=9"));
define("/gallery", () => import("./pages/gallery.js?v=11"));
define("/gallery/:id", () => import("./pages/artwork.js?v=4"));
define("/studio", () => import("./pages/studio.js?v=10"));
define("/heritage", () => import("./pages/heritage.js?v=5"));
define("/quiz", () => import("./pages/quiz.js?v=4"));
define("/quiz/:levelId", () => import("./pages/quizArena.js?v=4"));
define("/quiz/certificates", () => import("./pages/certificates.js?v=4"));
define("/quiz/certificate/:id", () => import("./pages/certificate.js?v=4"));
define("/guide", () => import("./pages/guide.js?v=7"));
define("/shop", () => import("./pages/shop.js?v=10"));
define("/customize", () => import("./pages/customize.js?v=14"));
define("/extract", () => import("./pages/extract.js?v=8"));
define("/trace", () => import("./pages/trace.js?v=1"));
define("/shop/cart", () => import("./pages/cart.js?v=6"));
define("/shop/checkout", () => import("./pages/checkout.js?v=5"));
define("/shop/success/:orderId", () => import("./pages/orderSuccess.js?v=4"));
define("/shop/:id", () => import("./pages/product.js?v=5"));
define("/account", () => import("./pages/account.js?v=13"));
define("/login", () => import("./pages/login.js?v=2"));
define("/support", () => import("./pages/support.js?v=4"));
define("/privacy", () => import("./pages/legal.js?v=4"));
define("/terms", () => import("./pages/legal.js?v=4"));
define("/admin", () => import("./pages/admin.js?v=4"));
define("/admin/*", () => import("./pages/admin.js?v=4"));

/* ============================================================
   Splash Screen · 开场动画控制器
   ============================================================ */
const SplashManager = {
  triggered: false,
  splashEl: null,

  // 创建并注入 Splash DOM
  create() {
    // 主页内容先隐藏
    document.body.classList.add("splash-active");

    const splash = document.createElement("div");
    splash.className = "splash-screen";
    splash.setAttribute("role", "presentation");
    splash.innerHTML = `
      <img
        class="splash-bg"
        src="./images/开场版画.jpg"
        alt="綦江农民版画"
        loading="eager"
        draggable="false"
      />
      <div class="splash-overlay" aria-hidden="true"></div>
      <div class="splash-overlay-reveal" aria-hidden="true"></div>
      <div class="splash-home-peek" aria-hidden="true"></div>
      <div class="splash-content">
        <h1 class="splash-title" aria-label="刻镜・新生">刻镜・新生</h1>
        <div class="splash-subtitle-wrap">
          <p class="splash-subtitle">点击进入刻镜・新生</p>
          <div class="splash-diamond" aria-hidden="true"></div>
        </div>
      </div>
    `;
    document.body.appendChild(splash);
    this.splashEl = splash;

    // 绑定事件
    this.bindEvents();
  },

  bindEvents() {
    const splash = this.splashEl;

    // 点击任意位置触发
    splash.addEventListener("click", (e) => {
      e.preventDefault();
      this.trigger();
    }, { once: false });

    // 键盘 Enter / Space
    const keyHandler = (e) => {
      if (!this.triggered && (e.key === "Enter" || e.key === " " || e.code === "Space")) {
        e.preventDefault();
        this.trigger();
      }
    };
    document.addEventListener("keydown", keyHandler);
    this._keyHandler = keyHandler;
  },

  // 触发进入动画序列
  trigger() {
    if (this.triggered) return;
    this.triggered = true;

    const splash = this.splashEl;
    if (!splash) return;

    // 移除键盘监听
    if (this._keyHandler) {
      document.removeEventListener("keydown", this._keyHandler);
      this._keyHandler = null;
    }

    // ===== 动画序列 =====
    // 阶段1：小字与菱形装饰先淡出 (0.3s ease-out)
    splash.classList.add("phase-1");

    // 阶段2：大字保持 0.2s 后开始扩散消散 (1.0s ease-in-out)
    setTimeout(() => {
      splash.classList.add("phase-2");

      // 阶段3：墨色遮罩消散 + 背景放大 + 画卷展开 (与大字消散并行)
      setTimeout(() => {
        splash.classList.add("phase-3");
      }, 20); // 微延迟，确保 CSS transition 触发

    }, 200); // 0.2s 后大字开始消散

    // 阶段4：主页内容从下方浮现 (延迟 1.2s，1s ease-out)
    setTimeout(() => {
      document.body.classList.remove("splash-active");
      document.body.classList.add("splash-home-reveal");
    }, 1200);

    // 总时长约 2.8s 后移除 splash 元素
    setTimeout(() => {
      splash.classList.add("fade-out");
      setTimeout(() => {
        if (splash.parentNode) {
          splash.parentNode.removeChild(splash);
        }
        document.body.classList.remove("splash-home-reveal");
        this.splashEl = null;
      }, 500);
    }, 2800);
  },

  destroy() {
    if (this._keyHandler) {
      document.removeEventListener("keydown", this._keyHandler);
      this._keyHandler = null;
    }
    if (this.splashEl && this.splashEl.parentNode) {
      this.splashEl.parentNode.removeChild(this.splashEl);
      this.splashEl = null;
    }
    document.body.classList.remove("splash-active", "splash-home-reveal");
  },
};

function boot() {
  // 仅在首页（路径为 / + 空hash或#/）启动 Splash Screen
  const hash = window.location.hash;
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const isHome = (path === "/" || path === "" || path === "/index.html") && 
                (hash === "" || hash === "#" || hash === "#/" || hash === "#/index.html");

  if (isHome) {
    SplashManager.create();
  }

  buildHeader();
  buildFooter();
  const main = document.getElementById("app-main");
  initRouter(main);
  auth.refresh(); // 后台验证 token，失败自动清登录态

  // 语言变化时刷新外壳 + 重渲染
  i18n.onChange(() => {
    buildHeader();
    buildFooter();
    refreshI18n();
  });

  // 标记页面已加载完成,启用入场动画(防止动画在页面未就绪时触发)
  document.body.classList.add('is-loaded');
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
