/* 登录 / 注册 */
import { el, toast } from "../ui.js";
import { auth } from "../auth.js";

export default function login() {
  const sec = el("section", { style: "min-height:70vh;display:flex;align-items:center;justify-content:center;padding:40px 16px;" });

  let mode = "login"; // login | register

  const title = el("h1", { style: "font-family:var(--f-serif);font-size:1.8rem;margin-bottom:4px;color:var(--brown);" }, ["登录刻镜・新生"]);
  const subtitle = el("p", { style: "color:var(--muted);font-size:.9rem;margin-bottom:24px;" }, ["登录后可上架原创版画、收藏作品、保存创作记录"]);

  const userInput = el("input", { type: "text", placeholder: "用户名（至少3位）", autocomplete: "username", style: "width:100%;padding:12px 14px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.95rem;box-sizing:border-box;" });
  const nickInput = el("input", { type: "text", placeholder: "昵称（选填，默认用用户名）", autocomplete: "nickname", style: "width:100%;padding:12px 14px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.95rem;box-sizing:border-box;display:none;" });
  const pwInput = el("input", { type: "password", placeholder: "密码（至少6位）", autocomplete: "current-password", style: "width:100%;padding:12px 14px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.95rem;box-sizing:border-box;" });
  const pw2Input = el("input", { type: "password", placeholder: "确认密码", autocomplete: "new-password", style: "width:100%;padding:12px 14px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.95rem;box-sizing:border-box;display:none;" });

  const submitBtn = el("button", { class: "btn btn-cinnabar", style: "width:100%;padding:13px;font-size:1rem;margin-top:8px;" }, ["登 录"]);
  const switchBtn = el("button", { class: "btn btn-ghost", style: "width:100%;padding:10px;font-size:.88rem;margin-top:8px;" }, ["还没有账号？立即注册"]);

  function setMode(m) {
    mode = m;
    const isReg = m === "register";
    title.textContent = isReg ? "注册刻镜・新生账号" : "登录刻镜・新生";
    nickInput.style.display = isReg ? "" : "none";
    pw2Input.style.display = isReg ? "" : "none";
    pwInput.autocomplete = isReg ? "new-password" : "current-password";
    submitBtn.textContent = isReg ? "注 册" : "登 录";
    switchBtn.textContent = isReg ? "已有账号？去登录" : "还没有账号？立即注册";
  }
  switchBtn.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

  submitBtn.addEventListener("click", async () => {
    const u = userInput.value.trim();
    const p = pwInput.value;
    if (!u || !p) { toast("请填写用户名和密码", ""); return; }
    submitBtn.disabled = true;
    submitBtn.textContent = "处理中…";
    try {
      let res;
      if (mode === "login") {
        res = await auth.login(u, p);
      } else {
        if (p !== pw2Input.value) { toast("两次密码不一致", ""); return; }
        res = await auth.register(u, p, nickInput.value.trim());
      }
      if (res.ok) {
        toast(mode === "login" ? "登录成功，欢迎 " + res.user.nickname : "注册成功，已自动登录", "success");
        setTimeout(() => { location.hash = "#/account"; location.reload(); }, 600);
      } else {
        toast(res.msg || "操作失败", "");
      }
    } catch (e) {
      toast("无法连接后端服务，请确认 8000 端口已启动", "");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "login" ? "登 录" : "注 册";
    }
  });

  const card = el("div", {
    style: "width:100%;max-width:380px;background:#fff;border:1px solid var(--line);border-radius:var(--r-lg);padding:36px 32px;box-shadow:0 12px 40px rgba(139,0,0,.08);box-sizing:border-box;",
  }, [
    el("div", { style: "text-align:center;margin-bottom:20px;" }, [
      el("div", { style: "width:56px;height:56px;border-radius:50%;background:var(--cinnabar);color:#fff;font-family:var(--f-serif);font-size:1.6rem;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;" }, ["綦"]),
      title, subtitle,
    ]),
    userInput,
    el("div", { style: "height:10px;" }),
    nickInput,
    el("div", { style: "height:10px;" }),
    pwInput,
    el("div", { style: "height:10px;" }),
    pw2Input,
    submitBtn,
    switchBtn,
  ]);

  sec.appendChild(card);
  return sec;
}
