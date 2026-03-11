const $ = (sel) => document.querySelector(sel);

function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(() => el.classList.remove("show"), 1800);
}

function getParam(name) {
  const url = new URL(window.location.href);
  const v = url.searchParams.get(name);
  return v ? v.trim() : "";
}

function safeText(s) {
  return (s ?? "").toString();
}

function buildShareText({ tier, quote, bless, mood }) {
  const m = mood ? `${mood} ` : "";
  return `我抽到了「${tier}」！\n${m}${quote}\n${bless}\n\n来试试你的运气：${window.location.href}`;
}

function setWeiboLink(text) {
  const btn = $("#weiboBtn");
  if (!btn) return;
  const weibo = new URL("https://service.weibo.com/share/share.php");
  weibo.searchParams.set("title", text);
  weibo.searchParams.set("url", window.location.href);
  btn.href = weibo.toString();
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      document.body.removeChild(ta);
      return false;
    }
  }
}

function burst(emoji = "✨") {
  const el = document.createElement("div");
  el.className = "burst";
  el.textContent = emoji;
  document.body.appendChild(el);

  const x = (Math.random() - 0.5) * 260;
  const y = -140 - Math.random() * 120;
  const r = (Math.random() - 0.5) * 35;

  if (window.gsap) {
    window.gsap.fromTo(
      el,
      { opacity: 0, y: 0, x: 0, rotate: 0, scale: 0.85 },
      {
        opacity: 1,
        y,
        x,
        rotate: r,
        scale: 1.25,
        duration: 0.9,
        ease: "power3.out",
      },
    );
    window.gsap.to(el, {
      opacity: 0,
      duration: 0.55,
      ease: "power2.out",
      delay: 0.65,
      onComplete: () => el.remove(),
    });
    return;
  }

  el.animate(
    [
      { opacity: 0, transform: "translate(-50%, -50%) scale(0.85)" },
      { opacity: 1, transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${r}deg) scale(1.25)` },
      { opacity: 0, transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${r}deg) scale(1.1)` },
    ],
    { duration: 1200, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
  ).onfinish = () => el.remove();
}

function openModal() {
  const modal = $("#wechatModal");
  if (!modal) return;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  const modal = $("#wechatModal");
  if (!modal) return;
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

function ensureQrCode(url) {
  const target = $("#qrcode");
  if (!target) return;
  target.innerHTML = "";
  if (!window.QRCode) {
    target.textContent = "二维码组件加载失败，请使用“复制链接”。";
    return;
  }
  window.QRCode.toCanvas(
    url,
    { width: 220, margin: 1, color: { dark: "#ffffff", light: "#00000000" } },
    (err, canvas) => {
      if (err) {
        target.textContent = "二维码生成失败，请使用“复制链接”。";
        return;
      }
      target.appendChild(canvas);
    },
  );
}

function main() {
  const tier = safeText(getParam("tier")) || "上上签";
  const quote = safeText(getParam("quote")) || "风起云开，万事顺意";
  const bless = safeText(getParam("bless")) || "愿你好运常伴";
  const mood = safeText(getParam("mood")) || "✨";

  const badge = $("#badge");
  const quoteEl = $("#quote");
  const blessEl = $("#bless");
  const note = $("#miniNote");

  if (badge) badge.textContent = tier;
  if (quoteEl) quoteEl.textContent = quote;
  if (blessEl) blessEl.textContent = bless;
  if (note) note.textContent = `你的幸运符号：${mood}（点下面表情可以“撒”一波好运）`;

  const shareText = buildShareText({ tier, quote, bless, mood });
  setWeiboLink(shareText);

  window.setTimeout(() => {
    burst(mood);
    burst("⭐");
    burst("🎉");
  }, 260);

  $("#emojiRow")?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const emoji = t.dataset.emoji;
    if (!emoji) return;
    burst(emoji);
  });

  $("#againBtn")?.addEventListener("click", () => {
    window.location.href = "./index.html";
  });

  $("#copyBtn")?.addEventListener("click", async () => {
    const ok = await copyToClipboard(shareText);
    toast(ok ? "已复制抽签文案" : "复制失败，请手动选择文本");
  });

  $("#shareBtn")?.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `我的幸运签：${tier}`,
          text: `${mood} ${quote}\n${bless}`,
          url: window.location.href,
        });
        toast("已唤起系统分享");
        return;
      } catch {
        // user cancelled
      }
    }
    const ok = await copyToClipboard(shareText);
    toast(ok ? "已复制分享文案（可粘贴到微博/微信）" : "无法唤起分享，请手动复制");
  });

  $("#wechatBtn")?.addEventListener("click", async () => {
    openModal();
    ensureQrCode(window.location.href);
    burst("🧧");
  });

  $("#copyLinkBtn")?.addEventListener("click", async () => {
    const ok = await copyToClipboard(window.location.href);
    toast(ok ? "已复制结果链接" : "复制失败");
  });

  $("#closeModalBtn")?.addEventListener("click", closeModal);
  $("#wechatModal")?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.dataset.close === "true") closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

document.addEventListener("DOMContentLoaded", main);

