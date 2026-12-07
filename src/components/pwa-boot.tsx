import { useEffect } from "react";

export function PwaBoot() {
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      (window as Window & { __tadkaInstall?: Event }).__tadkaInstall = event;
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return null;
}
