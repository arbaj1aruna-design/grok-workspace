const STORAGE_KEY = "latch.vault.v1";
const DISMISS_KEY = "latch.dismissed.v1";

export type Vault = {
  mobile: string;
  password: string;
  autoLogin: boolean;
};

/** Personal shortcut supplied for this device. Not written into links or logs. */
const PERSONAL_DRAFT: Vault = {
  mobile: "8170898432",
  password: "Arbaj8170",
  autoLogin: true,
};

export function readVault(): Vault | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Vault>;
    if (typeof data.mobile !== "string" || typeof data.password !== "string") return null;
    const mobile = data.mobile.replace(/\D/g, "");
    if (mobile.length < 8 || data.password.length < 4) return null;
    return {
      mobile,
      password: data.password,
      autoLogin: data.autoLogin !== false,
    };
  } catch {
    return null;
  }
}

export function ensurePersonalVault(): Vault | null {
  if (typeof localStorage === "undefined") return null;
  const existing = readVault();
  if (existing) return existing;
  if (localStorage.getItem(DISMISS_KEY)) return null;
  const next = { ...PERSONAL_DRAFT };
  writeVault(next);
  return next;
}

export function initialDraft(): Vault {
  if (typeof localStorage !== "undefined" && localStorage.getItem(DISMISS_KEY)) {
    return { mobile: "", password: "", autoLogin: true };
  }
  return { ...PERSONAL_DRAFT };
}

export function writeVault(vault: Vault) {
  const mobile = vault.mobile.replace(/\D/g, "");
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      mobile,
      password: vault.password,
      autoLogin: vault.autoLogin,
    }),
  );
  localStorage.removeItem(DISMISS_KEY);
}

export function clearVault() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.setItem(DISMISS_KEY, "1");
}
