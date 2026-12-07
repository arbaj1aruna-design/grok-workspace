import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy, Eye, EyeOff, Headset, KeyRound } from "lucide-react";
import { buildBookmarklet } from "@/lib/bookmark";
import { canOpenCopyPad, openCopyPad } from "@/lib/copy-pad";
import { SITE_NAME } from "@/lib/site";
import { clearVault, ensurePersonalVault, initialDraft, writeVault, type Vault } from "@/lib/vault";
import { useShop } from "@/lib/shop/store";

export function LatchScreen({ payAmount = 0, onPaid }: { payAmount?: number; onPaid?: () => void }) {
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;
  const paidOnce = useRef(false);
  const [ready, setReady] = useState(false);
  const [vault, setVault] = useState<Vault | null>(null);
  const latest = useShop((state) => state.orders[0]);
  const [draft, setDraft] = useState<Vault>({ mobile: "", password: "", autoLogin: true });
  const [editing, setEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [armed, setArmed] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<"mobile" | "password" | "bookmark" | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pipAvailable, setPipAvailable] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [board, setBoard] = useState<"mobile" | "password" | null>("mobile");
  const [crop, setCrop] = useState<{ x: number; y: number; w: number; h: number; s: number } | null>(null);
  const [qrCrop, setQrCrop] = useState<{ x: number; y: number; w: number; h: number; s: number } | null>(null);
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaPic, setCaptchaPic] = useState("");
  const [utr, setUtr] = useState("");
  const [showPay, setShowPay] = useState(false);
  const [fullPay, setFullPay] = useState(false);
  const [phase, setPhase] = useState<"wait" | "slide" | "go" | "pay">("wait");
  const showPayRef = useRef(false);
  const portRef = useRef<HTMLDivElement>(null);
  showPayRef.current = showPay;
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const afterLogin = useRef(0);
  const startedPaste = useRef(false);
  const holdDeposit = useRef(false);
  const payAmountRef = useRef(payAmount);
  const depositPaid = useRef(false);
  const depositStable = useRef(0);
  const amountHoldAt = useRef(0);
  const opened = useRef(false);
  const lastLoginClick = useRef(0);
  const loginTries = useRef(0);
  const lastDepositNav = useRef(0);
  const utrSent = useRef(false);
  const payAttemptAt = useRef(0);
  const depositSeenAt = useRef(0);
  const qrWaitAt = useRef(0);
  const restarting = useRef(false);
  const revealPage = useRef(false);
  const screenAt = useRef(Date.now());
  const qrSeenAt = useRef(0);
  const qrLocked = useRef(false);
  const payUrlRef = useRef("");
  const statusAt = useRef(0);
  const quietAt = useRef(Date.now());
  payAmountRef.current = payAmount || rememberedPay() || latestOrderTotal();

  useEffect(() => {
    const saved = ensurePersonalVault();
    setVault(saved);
    setDraft(saved ?? initialDraft());
    setReady(true);
    setPipAvailable(canOpenCopyPad());
  }, []);

  useEffect(() => {
    if (!ready || !vault || editing || opened.current) return;
    opened.current = true;
    startedPaste.current = false;
    loginTries.current = 0;
    setFrameKey((key) => key + 1);
    setArmed(true);
  }, [ready, vault, editing]);

  function pasteIntoForm() {
    if (!vault) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) {
      flash("লগইন স্ক্রিন এখনও খোলেনি।");
      return;
    }
    const inputs = Array.from(doc.querySelectorAll("input"));
    const pass = inputs.find((el) => {
      const ph = (el.getAttribute("placeholder") || "").toLowerCase();
      const type = (el.getAttribute("type") || "").toLowerCase();
      return el.classList.contains("fake-password") || type === "password" || ph.includes("password");
    });
    const phone = inputs.find((el) => {
      if (el === pass) return false;
      const ph = (el.getAttribute("placeholder") || "").toLowerCase();
      const type = (el.getAttribute("type") || "").toLowerCase();
      return type === "number" || type === "tel" || ph.includes("phone") || ph.includes("mobile");
    });
    const write = (el: HTMLInputElement, value: string) => {
      el.removeAttribute("readonly");
      const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
      if (desc?.set) desc.set.call(el, value);
      else el.value = value;
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: value, inputType: "insertText" }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.setAttribute("inputmode", "none");
      el.setAttribute("readonly", "true");
    };
    if (phone) write(phone, vault.mobile);
    if (pass) write(pass, vault.password);
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    if (!phone && !pass && !pastLogin(win)) {
      flash("লগইন ফর্ম এখনও খোলেনি। একটু পরে Paste চাপুন।");
      return;
    }
    if (phone || pass) flash("নম্বর আর পাস বসেছে। Captcha এলে সেটা আপনি দেবেন। Login নিজে চাপবে।");
    const ticket = ++afterLogin.current;
    const started = Date.now();
    const step = () => {
      if (afterLogin.current !== ticket) return;
      const frame = iframeRef.current?.contentWindow;
      if (!frame) return;
      if (pastLogin(frame)) {
        flash("Mine, তারপর Deposit খুলছে।");
        forceDeposit(frame);
        return;
      }
      if (Date.now() - started > 120_000) {
        flash("Captcha দিয়ে দিন। দেওয়া হয়ে গেলে Login নিজে চাপবে।");
        return;
      }
      window.setTimeout(step, 500);
    };
    step();
  }

  function hasToken(win: Window) {
    try {
      return Boolean(win.localStorage.getItem("ar_token")?.trim());
    } catch {
      return false;
    }
  }

  function pastLogin(win: Window) {
    if (hasToken(win)) return true;
    const path = win.location.pathname;
    return path === "/" || path.startsWith("/main") || path.startsWith("/home") || path.startsWith("/wallet");
  }

  function forceDeposit(win: Window) {
    if (!pastLogin(win)) return;
    const path = win.location.pathname;
    if (path === "/login" || path === "/register") return;
    if (path.startsWith("/wallet/recharge") || path.startsWith("/arUpi")) return;
    const now = Date.now();
    if (now - lastDepositNav.current < 1500) return;
    lastDepositNav.current = now;
    holdDeposit.current = true;
    win.location.assign("/wallet/recharge");
  }

  function goMineThenDeposit() {
    const doc = iframeRef.current?.contentDocument;
    const win = iframeRef.current?.contentWindow;
    if (!doc || !win) return;
    const root = doc.querySelector("#app") as
      | (HTMLElement & {
          __vue_app__?: {
            config?: { globalProperties?: { $router?: { push: (to: { name: string }) => unknown } } };
          };
        })
      | null;
    const router = root?.__vue_app__?.config?.globalProperties?.$router;
    const goDeposit = () => {
      holdDeposit.current = true;
      if (router) {
        void router.push({ name: "recharge" });
        return;
      }
      const label = Array.from(doc.querySelectorAll("div")).find(
        (el) => el.childElementCount === 0 && (el.textContent || "").trim() === "Deposit",
      );
      if (label?.parentElement) {
        label.parentElement.click();
        return;
      }
      win.location.assign("/wallet/recharge");
    };
    if (router) {
      void Promise.resolve(router.push({ name: "main" })).then(() => {
        window.setTimeout(goDeposit, 250);
      });
      return;
    }
    const tab = doc.getElementById("main");
    if (tab) {
      tab.click();
      window.setTimeout(goDeposit, 600);
      return;
    }
    win.location.assign("/wallet/recharge");
    holdDeposit.current = true;
  }

  function findQr(doc: Document) {
    const href = doc.location?.href || "";
    if (/\/login/i.test(href)) return null;
    const known = doc.querySelector(
      "img.qrc, canvas.qrc, #canvasDom, .qrc img, .qrc canvas, .qrimg img, .qrimg canvas, .qrcode img, .qrcode canvas, img[src*='qr' i], img[alt*='qr' i]",
    ) as HTMLElement | null;
    if (known && !known.closest(".captcha, .turnstile-box, .turnstile-inline, .login-wrapper")) {
      const rect = known.getBoundingClientRect();
      if (rect.width >= 70 && rect.height >= 70) return known;
    }
    return null;
  }

  function findCaptchaInput(doc: Document) {
    const nodes = Array.from(doc.querySelectorAll("input")) as HTMLInputElement[];
    return (
      nodes.find((el) => {
        if (el.type === "password" || el.type === "hidden") return false;
        const blob = `${el.placeholder} ${el.name} ${el.id} ${el.className}`.toLowerCase();
        if (/phone|mobile|password|amount|utr/.test(blob)) return false;
        return /captcha|verify|code|yzm/.test(blob) || el.closest(".captcha") !== null;
      }) || null
    );
  }

  function captchaPicture(doc: Document) {
    const img = doc.querySelector(".captcha img, img[src*='captcha' i], img[src*='code' i], img[alt*='captcha' i]") as HTMLImageElement | null;
    if (img?.src && !/qr/i.test(img.src)) return img.src;
    const canvas = doc.querySelector(".captcha canvas") as HTMLCanvasElement | null;
    try {
      return canvas ? canvas.toDataURL("image/png") : "";
    } catch {
      return "";
    }
  }

  function pushCaptcha(value: string) {
    const doc = iframeRef.current?.contentDocument;
    const input = doc ? findCaptchaInput(doc) : null;
    if (!input) return false;
    writeAmount(input, value);
    return true;
  }

  function paymentDoc() {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return null;
      const frames = Array.from(doc.querySelectorAll("iframe"));
      for (const frame of frames) {
        try {
          const inner = frame.contentDocument;
          if (inner?.querySelector("input")) return inner;
        } catch {
          /* a nested payment frame can be cross-origin */
        }
      }
      return doc;
    } catch {
      return null;
    }
  }

  function findUtrInput(doc: Document) {
    const nodes = Array.from(doc.querySelectorAll("input, textarea")) as HTMLInputElement[];
    return (
      nodes.find((el) => {
        const blob = `${el.placeholder} ${el.name} ${el.id} ${el.getAttribute("aria-label") || ""} ${el.className}`.toLowerCase();
        if (/password|phone|mobile|search/.test(blob) && !/utr|ref/.test(blob)) return false;
        return /utr|upi ref|ref no|transaction/.test(blob) || el.maxLength === 12 || el.getAttribute("maxlength") === "12";
      }) ||
      (doc.querySelector(".x-order-utr input, .inp input, input[maxlength='12']") as HTMLInputElement | null)
    );
  }

  function findUtrSubmit(doc: Document) {
    const known = doc.querySelector(".x-order-foot .submit, button.submit, .submit-btn") as HTMLElement | null;
    if (known) return known;
    const nodes = Array.from(doc.querySelectorAll("button, a, [role='button']")) as HTMLElement[];
    const loose = nodes.length ? nodes : (Array.from(doc.querySelectorAll("div, span")) as HTMLElement[]);
    return (
      loose.find((el) => {
        const text = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (text.length < 3 || text.length > 48) return false;
        if (/guide|paytm|phonepe|save/i.test(text)) return false;
        return /submit|send|confirm|verify/i.test(text);
      }) || null
    );
  }

  function pushUtr(digits: string) {
    const doc = paymentDoc();
    const input = doc ? findUtrInput(doc) : null;
    if (!input) return false;
    writeAmount(input, digits);
    return true;
  }

  function fillUtrNow() {
    const digits = utr.replace(/\D/g, "").slice(0, 12);
    if (digits.length < 12) {
      flash("১২ সংখ্যার UTR দিন।");
      return;
    }
    if (!pushUtr(digits)) {
      flash("পেমেন্টের UTR বক্স এখনও আসেনি।");
      return;
    }
    flash("UTR বসেছে।");
  }

  function sendUtrNow() {
    const digits = utr.replace(/\D/g, "").slice(0, 12);
    if (digits.length < 12) {
      flash("১২ সংখ্যার UTR দিন।");
      return;
    }
    const doc = paymentDoc();
    if (!doc || !pushUtr(digits)) {
      flash("পেমেন্টের UTR বক্স এখনও আসেনি।");
      return;
    }
    const button = findUtrSubmit(doc);
    if (!button) {
      flash("Send এখনও আসেনি।");
      return;
    }
    button.click();
    flash("Send চাপা হয়েছে।");
  }

  function sawQr(doc: Document) {
    if (findQr(doc)) return true;
    const text = doc.body?.innerText || "";
    return /ArUpiPay/i.test(text) && /Scan code to pay|Input UTR/i.test(text);
  }

  function onArUpi(doc: Document, href: string) {
    return /arupi/i.test(href) || /ArUpiPay/i.test(doc.body?.innerText || "");
  }

  function clickCancel(doc: Document) {
    const button = Array.from(doc.querySelectorAll("button, a, span, div")).find((el) => {
      const text = (el.textContent || "").trim();
      return /^cancel$/i.test(text) && (el as HTMLElement).children.length <= 2;
    }) as HTMLElement | undefined;
    button?.click();
  }

  function livePuzzle(doc: Document) {
    const nodes = Array.from(doc.querySelectorAll(".captcha, .turnstile-box, .turnstile-inline")) as HTMLElement[];
    return (
      nodes.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 140 && rect.height > 80 && rect.width < 560;
      }) || null
    );
  }

  function linkExpired(doc: Document) {
    const text = doc.body?.innerText || "";
    return /link has expired|initiate a new payment|payment expired|order expired|qr code expired|session expired/i.test(text);
  }

  function restartFromStart() {
    if (qrLocked.current || restarting.current) return;
    restarting.current = true;
    depositPaid.current = false;
    depositStable.current = 0;
    amountHoldAt.current = 0;
    startedPaste.current = false;
    holdDeposit.current = false;
    utrSent.current = false;
    loginTries.current = 0;
    lastLoginClick.current = 0;
    payAttemptAt.current = 0;
    depositSeenAt.current = 0;
    qrWaitAt.current = 0;
    qrSeenAt.current = 0;
    payUrlRef.current = "";
    quietAt.current = Date.now();
    lastDepositNav.current = 0;
    afterLogin.current += 1;
    setShowPay(false);
    setFullPay(false);
    setQrCrop(null);
    setCaptchaCode("");
    setCaptchaPic("");
    setFrameKey((key) => key + 1);
    flash("QR আসেনি। আবার লগইন করে নতুন পেমেন্ট হচ্ছে।");
    window.setTimeout(() => {
      restarting.current = false;
    }, 4000);
  }

  function fillDepositAndPay(doc: Document) {
    if (depositPaid.current) return;
    if (sawQr(doc)) {
      depositPaid.current = true;
      payAttemptAt.current = 0;
      return;
    }
    const amount = Math.round(payAmountRef.current) || latestOrderTotal();
    if (!amount) return;
    const target = String(amount);
    const input = findAmountInput(doc);
    const shown = (input?.value || "").replace(/\D/g, "");
    if (shown !== target) {
      amountHoldAt.current = 0;
      selectAmountChip(doc, amount);
      setOrderAmount(doc, amount);
      if (input) writeAmount(input, target);
      return;
    }
    if (!amountHoldAt.current) amountHoldAt.current = Date.now();
    if (Date.now() - amountHoldAt.current < 1000) return;
    const button = findPayButton(doc);
    if (!button || button.classList.contains("disabled")) return;
    depositPaid.current = true;
    payAttemptAt.current = Date.now();
    button.click();
    flash(`₹${amount} বসেছে। ১ সেকেন্ড পর Pay now চাপা হয়েছে।`);
  }

  function settleUtr(doc: Document) {
    if (utrSent.current) return;
    const input = doc.querySelector(".x-order-utr input, .inp input") as HTMLInputElement | null;
    if (!input) return;
    const digits = input.value.replace(/\D/g, "");
    if (digits.length < 12) return;
    const button = doc.querySelector(".x-order-foot .submit") as HTMLElement | null;
    if (!button) return;
    utrSent.current = true;
    button.click();
  }

  function dismissBlockers(doc: Document) {
    const boxes = Array.from(doc.querySelectorAll("div, section, aside")).filter((el) => {
      const text = el.textContent || "";
      return text.length < 700 && /Claim My Bonus|bonus alerts|free spins|unlock now/i.test(text);
    });
    const box = boxes.sort((a, b) => (a.textContent || "").length - (b.textContent || "").length)[0];
    if (!box) return;
    box.remove();
  }

  function maybeClickLogin(doc: Document) {
    if (doc.querySelector(".captcha")) return;
    const turnstile = doc.querySelector(".verify-wrapper, #turnstile-widget");
    const token = doc.querySelector("input[name='cf-turnstile-response']") as HTMLInputElement | null;
    if (turnstile && !token?.value) return;
    const inputs = Array.from(doc.querySelectorAll("input"));
    const pass = inputs.find((el) => {
      const ph = (el.getAttribute("placeholder") || "").toLowerCase();
      const type = (el.getAttribute("type") || "").toLowerCase();
      return el.classList.contains("fake-password") || type === "password" || ph.includes("password");
    });
    const phone = inputs.find((el) => el !== pass && (el.value || "").replace(/\D/g, "").length >= 8);
    if (!phone?.value || !pass?.value) return;
    const button = doc.querySelector(".handle button.btn") as HTMLButtonElement | null;
    if (!button || button.disabled) return;
    const now = Date.now();
    if (now - lastLoginClick.current < 4000) return;
    if (loginTries.current >= 4) {
      loginTries.current = 0;
      startedPaste.current = false;
      lastLoginClick.current = 0;
      pasteIntoForm();
      return;
    }
    lastLoginClick.current = now;
    loginTries.current += 1;
    button.click();
    flash("Login চাপা হয়েছে। Captcha এলে শুধু সেটা দিন।");
  }

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data as { source?: string; field?: string; phone?: boolean; pass?: boolean; url?: string } | null;
      if (!data || typeof data !== "object") return;
      if (data.source === "latch-expired") {
        if (!qrLocked.current) restartFromStart();
      }
      if (data.source === "latch-pay" && data.url && /quickPay|winss\.net|arupi/i.test(data.url)) {
        payUrlRef.current = data.url;
        window.setTimeout(() => {
          setShowPay(true);
          setFullPay(true);
          const frame = iframeRef.current;
          if (frame && /^https?:/i.test(data.url) && !data.url.includes(window.location.host)) frame.src = data.url;
        }, 2000);
      }
      if (data.source === "latch-focus") {
        setBoard(data.field === "password" ? "password" : "mobile");
      }
      if (data.source === "latch-filled") {
        if (data.phone || data.pass) flash("ফর্মের ঘরে বসেছে।");
      }
    }
    window.addEventListener("message", onMessage);
    return () => {
      afterLogin.current += 1;
      window.removeEventListener("message", onMessage);
    };
  }, []);

  useEffect(() => {
    if (!vault) return;
    screenAt.current = Date.now();
    revealPage.current = false;
    const watch = window.setInterval(() => {
      const doc = iframeRef.current?.contentDocument;
      const win = iframeRef.current?.contentWindow;
      if (!doc || !win) {
        const src = iframeRef.current?.src || "";
        const paySrc = /quickPay|winss\.net|arupi/i.test(payUrlRef.current)
          ? payUrlRef.current
          : /quickPay|winss\.net|arupi/i.test(src)
            ? src
            : "";
        if (paySrc && Date.now() - statusAt.current > 3000) {
          statusAt.current = Date.now();
          void fetch(`/pay-status?u=${encodeURIComponent(paySrc)}`)
            .then((response) => response.json())
            .then((data: { expired?: boolean }) => {
              if (data.expired && !qrLocked.current) restartFromStart();
            })
            .catch(() => undefined);
        }
        if (payAttemptAt.current && !qrLocked.current && !restarting.current && Date.now() - payAttemptAt.current > 12000) {
          restartFromStart();
        }
        return;
      }
      dismissBlockers(doc);
      const pageText = doc.body?.innerText || "";
      if (!paidOnce.current && /payment success|paid successfully|recharge successful|payment completed/i.test(pageText)) {
        paidOnce.current = true;
        onPaidRef.current?.();
      }
      if (linkExpired(doc) && !qrLocked.current) {
        restartFromStart();
        return;
      }
      const href = win.location.href;
      const puzzle = livePuzzle(doc);
      const picture = captchaPicture(doc);
      setCaptchaPic((prev) => (prev === picture ? prev : picture));
      const qrEl = findQr(doc);
      const paying = Boolean(qrEl);
      if (qrEl || puzzle || restarting.current || qrLocked.current) quietAt.current = Date.now();
      else if (Date.now() - quietAt.current > 14000) {
        restartFromStart();
        return;
      }
      if (!qrEl && !puzzle && !qrLocked.current && payAttemptAt.current && Date.now() - payAttemptAt.current > 12000) {
        restartFromStart();
        return;
      }
      if (qrEl) {
        if (!qrSeenAt.current) qrSeenAt.current = Date.now();
        if (Date.now() - qrSeenAt.current >= 2000) {
          qrLocked.current = true;
          payAttemptAt.current = 0;
          qrWaitAt.current = 0;
          if (paying && qrEl) {
            const rect = qrEl.getBoundingClientRect();
            const max = Math.min(portRef.current?.clientWidth || 260, 280);
            const next = {
              x: Math.round(rect.left),
              y: Math.round(rect.top),
              w: Math.round(rect.width),
              h: Math.round(rect.height),
              s: Math.max(1, Math.min(2.2, max / rect.width)),
            };
            setQrCrop((prev) =>
              prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h && Math.abs(prev.s - next.s) < 0.02
                ? prev
                : next,
            );
            setShowPay(true);
            setFullPay(false);
          } else {
            setQrCrop(null);
            setFullPay(true);
            setShowPay(true);
          }
        }
      } else if (!puzzle && !qrLocked.current) {
        qrSeenAt.current = 0;
        setShowPay(false);
        setQrCrop(null);
        setFullPay(false);
      }
      if (qrEl || !puzzle) {
        setCrop((prev) => (prev === null ? prev : null));
      } else {
        const rect = puzzle.getBoundingClientRect();
        const max = portRef.current?.clientWidth || rect.width;
        const next = {
          x: Math.round(rect.left),
          y: Math.round(rect.top),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          s: Math.max(0.8, Math.min(1.4, max / rect.width)),
        };
        setCrop((prev) =>
          prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h && Math.abs(prev.s - next.s) < 0.02
            ? prev
            : next,
        );
      }
      const nextPhase = win.location.pathname.startsWith("/wallet/recharge")
        ? "pay"
        : pastLogin(win)
          ? "go"
          : puzzle
            ? "slide"
            : "wait";
      setPhase((prev) => (prev === nextPhase ? prev : nextPhase));
      if (!pastLogin(win)) {
        if (!startedPaste.current && doc.querySelector(".login-wrapper input, input")) {
          startedPaste.current = true;
          pasteIntoForm();
        }
        maybeClickLogin(doc);
      } else {
        forceDeposit(win);
      }
      if (win.location.pathname.startsWith("/wallet/recharge")) {
        if (!depositSeenAt.current) depositSeenAt.current = Date.now();
        fillDepositAndPay(doc);
      } else if ((onArUpi(doc, href) && sawQr(doc)) || /quickPay|winss\.net/i.test(href)) {
        depositPaid.current = true;
        depositSeenAt.current = 0;
        payAttemptAt.current = 0;
        qrWaitAt.current = 0;
      } else if (pastLogin(win) && !qrLocked.current) {
        clickCancel(doc);
        if (!qrWaitAt.current) qrWaitAt.current = Date.now();
        if (Date.now() - qrWaitAt.current > 4000) restartFromStart();
      } else {
        depositSeenAt.current = 0;
      }
    }, 400);
    return () => window.clearInterval(watch);
  }, [vault]);

  function flash(message: string) {
    setNotice(message);
  }

  async function copyValue(kind: "mobile" | "password" | "bookmark", value: string) {
    const ok = await copyText(value);
    if (!ok) {
      flash("Could not copy. Select the field and copy it manually.");
      return;
    }
    setCopied(kind);
    flash(kind === "bookmark" ? "Bookmark address copied." : "Copied.");
    window.setTimeout(() => {
      setCopied((current) => (current === kind ? null : current));
    }, 1400);
  }

  function save(event?: FormEvent) {
    event?.preventDefault();
    const mobile = draft.mobile.replace(/\D/g, "");
    if (mobile.length < 8 || mobile.length > 15) {
      setError("Enter the mobile number, digits only.");
      return;
    }
    if (draft.password.trim().length < 4) {
      setError("Enter the password.");
      return;
    }
    const next: Vault = { mobile, password: draft.password, autoLogin: draft.autoLogin };
    writeVault(next);
    setVault(next);
    setDraft(next);
    setEditing(false);
    setShowPassword(false);
    setError("");
    setConfirmClear(false);
    flash("Saved on this device.");
  }

  function updateAuto(next: boolean) {
    if (vault && !editing) {
      const updated = { ...vault, autoLogin: next };
      writeVault(updated);
      setVault(updated);
      setDraft(updated);
      if (!next) setArmed(false);
      return;
    }
    setDraft((current) => ({ ...current, autoLogin: next }));
  }

  function removeSaved() {
    clearVault();
    setVault(null);
    setDraft({ mobile: "", password: "", autoLogin: true });
    setEditing(false);
    setArmed(false);
    setShowPassword(false);
    setConfirmClear(false);
    setError("");
    flash("Removed from this browser.");
  }

  const showingForm = ready && (!vault || editing);
  const bookmark = vault ? buildBookmarklet(vault.mobile, vault.password) : "";

  if (ready && vault && !editing) {
    const item = latest?.items[0];
    const amount = Math.round(payAmount || latest?.total || 0);
    const qty = latest?.items.reduce((sum, line) => sum + line.qty, 0) ?? 0;
    return (
      <main className="min-h-dvh bg-[#fffaf6] pb-8 text-[#171717]">
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-[#ffe11b] px-3 py-2.5">
          <Link to="/orders" aria-label="Back" className="grid size-9 place-items-center rounded-full bg-black/5 text-[#171717] no-underline">←</Link>
          <img src="/tadka-logo.png?v=2" alt="" className="size-10 rounded-xl bg-white object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-xl leading-none font-bold">Tadka</p>
            <p className="text-[11px]">Online Shopping</p>
          </div>
          <span className="rounded-full bg-[#16a34a] px-2 py-1 text-[10px] font-semibold text-white">Verified</span>
          <Link to="/contact" className="flex h-9 items-center gap-1 rounded-full border border-[#171717] px-3 text-sm text-[#171717] no-underline">
            <Headset className="size-4" /> Need Help?
          </Link>
        </header>
        <div className="px-3 pt-3">
          <article className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-sm">
            {item?.image ? <img src={item.image} alt="" className="size-16 rounded-2xl bg-[#fff7f0] object-contain" /> : <span className="grid size-16 place-items-center rounded-2xl bg-[#fff7f0]">📦</span>}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item?.name || "Your order"}</p>
              <p className="text-xs text-[#6b7280]">Order ID: #{latest?.id || "—"}</p>
              <p className="text-sm">₹{amount} · {qty || 1} Item</p>
            </div>
            <span className="rounded-full bg-[#fff1e6] px-2 py-1 text-[11px] text-[#ff7a1a]">Payment Pending</span>
          </article>
          <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-[11px]">
            {[
              ["1", "Order Placed", "bg-[#16a34a]"],
              ["2", "Processing", "bg-[#ff7a1a]"],
              ["3", "Out for Delivery", "bg-[#e5e7eb] text-[#6b7280]"],
              ["4", "Delivered", "bg-[#e5e7eb] text-[#6b7280]"],
            ].map(([n, label, tone]) => (
              <li key={label}>
                <span className={`mx-auto grid size-6 place-items-center rounded-full text-[10px] font-bold text-white ${tone}`}>{n}</span>
                <span className="mt-1 block">{label}</span>
              </li>
            ))}
          </ol>
          <h1 className="mt-6 text-center text-2xl font-bold">Your order is <span className="text-[#ff7a1a]">processing</span></h1>
          <p className="mt-1 text-center text-sm text-[#6b7280]">Please complete the payment below to confirm your order.</p>
          <section className="mt-4 rounded-[1.6rem] border-2 border-[#ffb088] bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">Pay Now via UPI</p>
              <span className="rounded-full bg-[#ecfdf3] px-2 py-1 text-[10px] font-semibold text-[#15803d]">Verified</span>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="flex h-9 items-center gap-1 rounded-full bg-[#5f259f] px-3 text-xs font-semibold text-white">PhonePe</span>
              <span className="flex h-9 items-center gap-1 rounded-full bg-[#00baf2] px-3 text-xs font-semibold text-white">Paytm</span>
            </div>
            <ol className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] text-[#6b7280]">
              <li className="rounded-2xl bg-[#fff7f0] px-2 py-2"><span className="block font-semibold text-[#171717]">1. Scan</span>PhonePe or Paytm</li>
              <li className="rounded-2xl bg-[#fff7f0] px-2 py-2"><span className="block font-semibold text-[#171717]">2. Pay</span>This order amount</li>
              <li className="rounded-2xl bg-[#fff7f0] px-2 py-2"><span className="block font-semibold text-[#171717]">3. Verify</span>Enter the UTR</li>
            </ol>
            {crop && !qrCrop && !fullPay ? <p className="mt-1 text-sm text-[#6b7280]">Slide the check. The rest of the payment page stays hidden.</p> : null}
            {crop && !qrCrop && !fullPay ? (
              <div className="mb-3">
                <p className="text-sm font-semibold">Picture check</p>
                {captchaPic ? <img src={captchaPic} alt="Captcha" className="mt-2 h-24 w-full rounded-2xl bg-[#f8f5ff] object-contain" /> : null}
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-[#ffd7bf] px-3"
                  placeholder="Type the characters in the picture"
                  value={captchaCode}
                  autoComplete="off"
                  onChange={(event) => {
                    const value = event.target.value.slice(0, 8);
                    setCaptchaCode(value);
                    pushCaptcha(value);
                  }}
                />
                <p className="mt-1 text-xs text-[#6b7280]">What you type here is typed into the captcha below. You still solve it yourself.</p>
              </div>
            ) : null}
            <div className={qrCrop ? "mt-3 flex gap-3" : "mt-3"}>
              <div
                ref={portRef}
                className="verify-port shrink-0 overflow-hidden rounded-2xl bg-white"
                style={
                  qrCrop
                    ? { width: 148, height: Math.min(168, Math.round(qrCrop.h * qrCrop.s)), minHeight: 0 }
                    : fullPay
                      ? { height: "62dvh", width: "100%" }
                      : crop
                        ? { height: Math.max(140, Math.round(crop.h * crop.s)), width: "100%" }
                        : { height: 0, width: 0 }
                }
              >
                <iframe
                  ref={iframeRef}
                  key={frameKey}
                  title={qrCrop ? "Payment QR" : "Verification puzzle"}
                  src="/login"
                  className={fullPay && !qrCrop ? "verify-frame pay-frame" : "verify-frame"}
                  style={
                    qrCrop
                      ? { left: 0, top: 0, visibility: "visible", pointerEvents: "none", transform: `scale(${qrCrop.s}) translate(${-qrCrop.x}px, ${-qrCrop.y}px)` }
                      : fullPay
                        ? { visibility: "visible", pointerEvents: "auto" }
                        : crop
                          ? { left: 0, top: -8, visibility: "visible", pointerEvents: "auto", transform: `scale(${crop.s}) translate(${-crop.x - 4}px, ${-crop.y - 6}px)` }
                          : { visibility: "hidden", pointerEvents: "none" }
                  }
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                  referrerPolicy="no-referrer"
                />
              </div>
              {qrCrop ? (
                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl bg-[#fffaf6] p-3">
                    <p className="text-xs text-[#6b7280]">Amount to Pay</p>
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-[#ff7a1a]">₹{amount}</p>
                      <button type="button" aria-label="Copy amount" onClick={() => void navigator.clipboard?.writeText(String(amount))}><Copy className="size-4" /></button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6b7280]">Scan this QR in PhonePe, Google Pay or Paytm. The code is from the payment page, not a shop UPI id.</p>
                </div>
              ) : null}
            </div>
            {!qrCrop && !crop && !fullPay ? (
              <div className="grid place-items-center py-8" aria-hidden="true">
                <span className="relative grid size-24 place-items-center">
                  <i className="absolute inset-0 animate-ping rounded-full bg-[#ff7a1a]/20" />
                  <i className="absolute inset-3 animate-pulse rounded-full bg-[#ff7a1a]/30" />
                  <i className="relative size-10 rounded-2xl bg-gradient-to-br from-[#ff7a1a] to-[#ffb088] shadow-lg" />
                </span>
                <span className="mt-4 flex gap-1">
                  <i className="size-2 animate-bounce rounded-full bg-[#ff7a1a] [animation-delay:0ms]" />
                  <i className="size-2 animate-bounce rounded-full bg-[#ff7a1a] [animation-delay:120ms]" />
                  <i className="size-2 animate-bounce rounded-full bg-[#ff7a1a] [animation-delay:240ms]" />
                </span>
              </div>
            ) : null}
            {qrCrop || fullPay ? (
              <div className="mt-3 grid gap-2">
                <input className="h-11 rounded-xl border border-[#ffd7bf] px-3" inputMode="numeric" maxLength={12} placeholder="12 digit UTR" value={utr} onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, "").slice(0, 12);
                  setUtr(digits);
                  if (digits) pushUtr(digits);
                }} />
                <button type="button" className="h-12 rounded-full bg-[#ff7a1a] font-semibold text-white" onClick={sendUtrNow}>I have Paid</button>
                <button type="button" className="h-12 rounded-full border border-[#ffb088] font-semibold text-[#ff7a1a]" onClick={() => {
                  const text = paymentDoc()?.body?.innerText || "";
                  if (/success|paid|completed/i.test(text)) flash("Payment looks complete.");
                  else if (/expired|login/i.test(text)) flash("Payment page changed. Starting again.");
                  else flash("Still waiting for this payment.");
                }}>Check Payment Status</button>
              </div>
            ) : null}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="rise">
        <p className="font-display text-4xl leading-none tracking-tight text-fg italic">Latch</p>
        <p className="mt-2 text-sm text-muted">Private sign-in shortcut</p>
      </header>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>

      {!ready ? <LoadingPanel /> : null}

      {showingForm ? (
        <form className="panel rise mt-8 p-5" onSubmit={save}>
          <h1 className="font-display text-2xl leading-tight text-fg">
            {editing ? "Edit sign-in" : "Save sign-in"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Stored in this browser only. It is not added to the website link, and it is not asked for again
            after you save.
          </p>

          <label className="mt-6 block text-sm font-medium text-fg" htmlFor="mobile">
            Mobile number
          </label>
          <input
            id="mobile"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            value={draft.mobile}
            onChange={(event) => {
              setDraft((current) => ({ ...current, mobile: event.target.value }));
              setError("");
            }}
            className="mt-2 h-12 w-full rounded-control border border-line bg-subtle px-3 text-base text-fg"
          />

          <label className="mt-4 block text-sm font-medium text-fg" htmlFor="password">
            Password
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              spellCheck={false}
              value={draft.password}
              onChange={(event) => {
                setDraft((current) => ({ ...current, password: event.target.value }));
                setError("");
              }}
              className="h-12 min-w-0 flex-1 rounded-control border border-line bg-subtle px-3 text-base text-fg"
            />
            <button
              type="button"
              className="press grid h-12 w-12 shrink-0 place-items-center rounded-control border border-line bg-subtle text-fg"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff className="size-5" strokeWidth={1.75} /> : <Eye className="size-5" strokeWidth={1.75} />}
            </button>
          </div>

          <AutoRow checked={draft.autoLogin} onChange={updateAuto} />

          {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
          {notice && !error ? <p className="mt-4 text-sm text-muted">{notice}</p> : null}

          <div className="mt-6 flex gap-2">
            <button
              id="save-signin"
              type="submit"
              className="press h-12 flex-1 rounded-control bg-accent text-sm font-medium text-accent-fg"
            >
              Save on this device
            </button>
            {editing ? (
              <button
                type="button"
                className="press h-12 rounded-control border border-line px-4 text-sm text-fg"
                onClick={() => {
                  if (vault) setDraft(vault);
                  setEditing(false);
                  setError("");
                  setShowPassword(false);
                }}
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {ready && vault && !editing ? (
        <section className="panel rise mt-8 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-control bg-subtle text-fg">
              <KeyRound className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-2xl leading-tight text-fg">{SITE_NAME}</h1>
              <p className="mt-1 text-sm text-muted">
                লগইন ঘরে চাপুন, তারপর Paste। নম্বর আর পাসওয়ার্ড ওই ফর্মেই বসবে। মোবাইলের কিবোর্ড খুলবে না।
              </p>
            </div>
          </div>

          <button
            id="open-site"
            type="button"
            className="press mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-control bg-accent text-sm font-medium text-accent-fg"
            onClick={() => {
              setFrameKey((key) => key + 1);
              setArmed(true);
              frameRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }}
          >
            {vault.autoLogin ? "Auto login" : `Open ${SITE_NAME}`}
          </button>
          <p className="mt-2 text-center text-xs text-faint">এই পেজেই, ছোট স্ক্রিনে</p>

          <div ref={frameRef} className="site-screen mt-4">
            <p className="site-screen-bar">13lwin.com/login</p>
            <iframe
              ref={iframeRef}
              key={frameKey}
              title="13L"
              src="/login"
              className="site-frame"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
            />
            <div className="site-keyboard">
              <p className="site-key-label">{board === "password" ? "পাসওয়ার্ড ঘর" : "নম্বর ঘর"}</p>
              <button id="paste-key" type="button" className="paste-key" onClick={pasteIntoForm}>
                Paste
              </button>
            </div>
          </div>

          <AutoRow checked={vault.autoLogin} onChange={updateAuto} />

          {armed && vault.autoLogin ? (
            <p className="mt-4 rounded-control bg-subtle px-3 py-3 text-sm text-fg">
              Paste নম্বর আর পাস বসায়। Login নিজে চাপে। Captcha এলে শুধু সেটা আপনি দেবেন। তারপর Mine, Deposit, অর্ডারের টাকা, Pay now।
            </p>
          ) : null}

          {notice ? <p className="mt-4 text-sm text-muted">{notice}</p> : null}

          <div className="mt-6 border-t border-line pt-5">
            <h2 className="text-sm font-medium text-fg">Saved sign-in</h2>
            <p className="mt-1 text-sm text-muted">On this device. Not sent anywhere.</p>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-faint">সঠিক মোবাইল নম্বর</p>
                <p className="truncate text-2xl tabular-nums tracking-tight text-fg">{vault.mobile}</p>
              </div>
              <button
                id="copy-mobile"
                type="button"
                className="press h-11 shrink-0 rounded-control border border-line px-3 text-sm text-fg"
                onClick={() => copyValue("mobile", vault.mobile)}
              >
                {copied === "mobile" ? <Check className="size-4" strokeWidth={1.75} /> : "নম্বর কপি"}
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-faint">Password</p>
                <p className="text-base tracking-widest text-fg">••••••••</p>
              </div>
              <button
                id="copy-password"
                type="button"
                className="press inline-flex h-11 shrink-0 items-center gap-2 rounded-control border border-line px-3 text-sm text-fg"
                onClick={() => copyValue("password", vault.password)}
              >
                <Copy className="size-4" strokeWidth={1.75} />
                {copied === "password" ? "কপি হয়েছে" : "পাসওয়ার্ড কপি"}
              </button>
            </div>
          </div>

          {vault.autoLogin ? (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-medium text-fg">Fill login</h2>
              <p className="mt-1 text-sm text-muted">
                লগইন পেজে Fill login চাপুন। নম্বর আর পাসওয়ার্ড বসে যাবে। Captcha bypass হবে না, Login বাটনও চাপা হবে না। কম্পিউটারে এই বাটন bookmarks বারে টেনে রাখুন।
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  id="fill-login"
                  href={bookmark}
                  draggable
                  className="press inline-flex h-11 items-center rounded-control bg-subtle px-4 text-sm font-medium text-fg no-underline"
                  onClick={(event) => {
                    event.preventDefault();
                    flash("Fill login bookmarks বারে টানুন। লগইন পেজে চাপলে নম্বর আর পাসওয়ার্ড বসবে।");
                  }}
                >
                  Fill login
                </a>
                <button
                  type="button"
                  className="press h-11 rounded-control border border-line px-4 text-sm text-fg"
                  onClick={() => copyValue("bookmark", bookmark)}
                >
                  {copied === "bookmark" ? "Copied" : "Copy bookmark"}
                </button>
                {pipAvailable ? (
                  <button
                    type="button"
                    className="press h-11 rounded-control border border-line px-4 text-sm text-fg"
                    onClick={() => {
                      openCopyPad(vault.mobile, vault.password).catch(() => {
                        flash("Copy pad is not available in this browser.");
                      });
                    }}
                  >
                    Keep copy pad open
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted">Auto login is off. Opening {SITE_NAME} will not fill the form.</p>
          )}

          <div className="mt-6 flex gap-2">
            <button
              type="button"
              className="press h-11 flex-1 rounded-control border border-line text-sm text-fg"
              onClick={() => {
                setEditing(true);
                setDraft(vault);
                setError("");
                setConfirmClear(false);
              }}
            >
              Edit
            </button>
            {confirmClear ? (
              <>
                <button
                  type="button"
                  className="press h-11 rounded-control border border-line px-3 text-sm text-danger"
                  onClick={removeSaved}
                >
                  Remove
                </button>
                <button
                  type="button"
                  className="press h-11 rounded-control border border-line px-3 text-sm text-fg"
                  onClick={() => setConfirmClear(false)}
                >
                  Keep
                </button>
              </>
            ) : (
              <button
                type="button"
                className="press h-11 flex-1 rounded-control border border-line text-sm text-muted"
                onClick={() => setConfirmClear(true)}
              >
                Remove
              </button>
            )}
          </div>
        </section>
      ) : null}

      <footer className="mt-6 px-1 text-xs leading-relaxed text-faint">
        For an account you own. This does not change {SITE_NAME}. Captcha bypass হয় না।
      </footer>
    </main>
  );
}

function AutoRow({ checked, onChange }: { checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-5">
      <div>
        <p className="text-sm font-medium text-fg">Auto login</p>
        <p className="mt-1 text-sm text-muted">
          লগইন স্ক্রিনে নম্বর আর পাসওয়ার্ড বসায়। Captcha বা OTP ছোঁয়া হয় না।
        </p>
      </div>
      <button
        id="auto-login"
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="Auto login"
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-8 w-12 shrink-0 rounded-full border border-line ${checked ? "bg-accent" : "bg-subtle"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-6 rounded-full motion-safe:transition-transform motion-safe:duration-150 ${checked ? "translate-x-5 bg-accent-fg" : "translate-x-0 bg-fg"}`}
        />
      </button>
    </div>
  );
}

function latestOrderTotal() {
  try {
    const total = useShop.getState().orders[0]?.total ?? 0;
    if (total > 0) return Math.round(total);
  } catch {
    /* the saved copy below still has the total */
  }
  try {
    const raw = localStorage.getItem("bazaar.store.v1") || localStorage.getItem("tadka.store.v1");
    const total = raw ? Number(JSON.parse(raw)?.state?.orders?.[0]?.total) : 0;
    return Number.isFinite(total) && total > 0 ? Math.round(total) : 0;
  } catch {
    return 0;
  }
}

function setOrderAmount(doc: Document, amount: number) {
  const input = findAmountInput(doc);
  const typed = Number((input?.value || "").replace(/\D/g, ""));
  const host = (input?.closest(".amount-input, .Recharge__content-paymoney__money-input") ||
    input) as (HTMLElement & { __vueParentComponent?: AmountVue }) | null;
  const field = host?.__vueParentComponent;
  const call = (fn: unknown) => {
    if (typeof fn === "function") {
      fn(amount);
      return true;
    }
    if (Array.isArray(fn)) return fn.some((item) => typeof item === "function" && (item(amount), true));
    return false;
  };
  const called = call(field?.vnode?.props?.["onUpdate:modelValue"]);
  try {
    field?.emit?.("update:modelValue", String(amount));
  } catch {
    /* the ref write below is what Pay now reads */
  }
  let matched = false;
  let node = field?.parent;
  for (let depth = 0; depth < 8 && node; depth += 1) {
    for (const bag of [node.setupState, node.ctx, node.exposed]) {
      if (!bag) continue;
      for (const key of Object.keys(bag)) {
        const ref = bag[key] as { value?: unknown } | undefined;
        if (!ref || typeof ref !== "object" || !("value" in ref)) continue;
        const current = Number(ref.value);
        if (!Number.isFinite(current) || typed <= 0 || current !== typed) continue;
        ref.value = amount;
        if (Number(ref.value) === amount) matched = true;
      }
    }
    node = node.parent;
  }
  return matched || called;
}

type AmountVue = {
  emit?: (event: string, value: string) => void;
  vnode?: { props?: Record<string, unknown> | null };
  parent?: AmountVue | null;
  setupState?: Record<string, unknown> | null;
  ctx?: Record<string, unknown> | null;
  exposed?: Record<string, unknown> | null;
};

function selectAmountChip(doc: Document, amount: number) {
  const labels = new Set([`₹${amount}`, `₹${amount.toLocaleString("en-IN")}`, String(amount)]);
  const chip = Array.from(doc.querySelectorAll("div, button, span")).find((el) => {
    if (el.children.length > 3) return false;
    const text = (el.textContent || "").replace(/\s+/g, "");
    return labels.has(text) || text === `₹${amount}+` ;
  }) as HTMLElement | undefined;
  if (!chip || chip.dataset.latchAmount === String(amount)) return;
  chip.dataset.latchAmount = String(amount);
  chip.click();
}

function findAmountInput(doc: Document) {
  return doc.querySelector(
    ".amount-input input, .Recharge__content-paymoney__money-input input, .input-wrapper input",
  ) as HTMLInputElement | null;
}

function findPayButton(doc: Document) {
  const known = doc.querySelector(".pay-btn .red-btn, .pay-btn .btn_main_style") as HTMLElement | null;
  if (known) return known;
  const nodes = Array.from(doc.querySelectorAll("div, button")).filter((el) => (el.textContent || "").trim() === "Pay now");
  return nodes.sort((a, b) => a.querySelectorAll("*").length - b.querySelectorAll("*").length)[0] as HTMLElement | undefined;
}

function writeAmount(input: HTMLInputElement, value: string) {
  const vue = (
    input as HTMLInputElement & {
      __vueParentComponent?: {
        emit?: (event: string, next: string) => void;
        vnode?: { props?: Record<string, unknown> };
      };
    }
  ).__vueParentComponent;
  try {
    vue?.emit?.("update:modelValue", value);
  } catch {
    /* the input event still updates the field */
  }
  const handler = vue?.vnode?.props?.["onUpdate:modelValue"];
  if (typeof handler === "function") handler(value);
  input.removeAttribute("readonly");
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  if (desc?.set) desc.set.call(input, value);
  else input.value = value;
  input.dispatchEvent(new InputEvent("input", { bubbles: true, data: value, inputType: "insertText" }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function rememberedPay() {
  if (typeof sessionStorage === "undefined") return 0;
  const amount = Number(sessionStorage.getItem("tadka.pay") || 0);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
}

function LoadingPanel() {
  return (
    <div className="panel mt-8 p-5" aria-hidden="true">
      <div className="h-6 w-28 rounded-control bg-subtle" />
      <div className="mt-6 h-12 rounded-control bg-subtle" />
      <div className="mt-4 h-16 rounded-control bg-subtle" />
    </div>
  );
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
