type PictureInPicture = {
  requestWindow: (opts: { width: number; height: number }) => Promise<Window>;
};

function pipApi(): PictureInPicture | null {
  const doc = document as Document & { documentPictureInPicture?: PictureInPicture };
  return doc.documentPictureInPicture ?? null;
}

export function canOpenCopyPad() {
  return pipApi() !== null;
}

export async function openCopyPad(mobile: string, password: string) {
  const api = pipApi();
  if (!api) throw new Error("unavailable");
  const pip = await api.requestWindow({ width: 320, height: 248 });
  const doc = pip.document;
  doc.documentElement.lang = "en";
  const style = doc.createElement("style");
  style.textContent = [
    "html,body{margin:0;background:#17191f;color:#f3f1ec;font:500 15px/1.4 Outfit,Segoe UI,sans-serif}",
    "body{padding:16px;display:flex;flex-direction:column;gap:10px}",
    "p{margin:0;color:#a7a59e;font-size:13px}",
    "button{height:48px;border:0;border-radius:12px;background:#e7e2d8;color:#14161b;font:600 15px Outfit,Segoe UI,sans-serif}",
    "button.ghost{background:#21242c;color:#f3f1ec;border:1px solid #2c2f37}",
  ].join("");
  doc.head.appendChild(style);
  const note = doc.createElement("p");
  note.textContent = "Paste into the 13L login screen. Captcha and OTP stay there.";
  doc.body.append(note, fieldButton(pip, "Copy mobile number", mobile), fieldButton(pip, "Copy password", password, true));
}

function fieldButton(pip: Window, label: string, value: string, ghost = false) {
  const button = pip.document.createElement("button");
  button.type = "button";
  button.textContent = label;
  if (ghost) button.className = "ghost";
  button.addEventListener("click", async () => {
    try {
      await pip.navigator.clipboard.writeText(value);
      button.textContent = "Copied";
      pip.setTimeout(() => {
        button.textContent = label;
      }, 1400);
    } catch {
      button.textContent = "Could not copy";
    }
  });
  return button;
}
