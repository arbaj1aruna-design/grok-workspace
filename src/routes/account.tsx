import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useShop } from "@/lib/shop/store";
import { Field, TadkaShell, fieldClass } from "@/components/food/ui";

export const Route = createFileRoute("/account")({
  validateSearch: (search: Record<string, unknown>) => ({
    next: search.next === "/checkout" || search.next === "/payment" ? search.next : "",
  }),
  head: () => ({ meta: [{ title: "Login — Tadka" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { next } = Route.useSearch();
  const profile = useShop((state) => state.profile);
  const session = useShop((state) => state.session);
  const register = useShop((state) => state.register);
  const login = useShop((state) => state.login);
  const signOut = useShop((state) => state.signOut);
  const [mode, setMode] = useState<"login" | "signup">(session ? "login" : "signup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function goOn() {
    if (next === "/checkout" || next === "/payment") void navigate({ to: next });
  }

  return (
    <TadkaShell title="Sign in before you place an order.">
      <div className="login-stage">
        <div className="login-bag" aria-hidden="true" />
        <div className="login-card rounded-2xl bg-white p-4 shadow-sm">
          {session ? (
            <>
              <p className="font-medium">{profile?.name}</p>
              <p className="text-sm text-[#6b7280]">{profile?.phone}</p>
              <button type="button" className="mt-4 text-sm text-[#b45309]" onClick={signOut}>Log out</button>
            </>
          ) : (
            <>
              <div className="mb-3 flex gap-2">
                <button type="button" className={`h-10 rounded-full px-4 text-sm ${mode === "login" ? "bg-[#2874f0] text-white" : "bg-[#f1f3f6]"}`} onClick={() => setMode("login")}>Login</button>
                <button type="button" className={`h-10 rounded-full px-4 text-sm ${mode === "signup" ? "bg-[#2874f0] text-white" : "bg-[#f1f3f6]"}`} onClick={() => setMode("signup")}>Create account</button>
              </div>
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const result = mode === "signup" ? register({ name, phone, password }) : login(phone, password);
                  if (result) {
                    setError(result);
                    return;
                  }
                  setError("");
                  setPassword("");
                  goOn();
                }}
              >
                {mode === "signup" ? <Field label="Name"><input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} /></Field> : null}
                <Field label="Mobile number"><input className={fieldClass} inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
                <Field label="Password"><input className={fieldClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
                {error ? <p className="text-sm text-[#b45309]">{error}</p> : null}
                <button type="submit" className="h-12 rounded-full bg-[#fb641b] text-white">{mode === "signup" ? "Save and continue" : "Login"}</button>
              </form>
              <p className="mt-3 text-xs text-[#6b7280]">Number and password stay on this phone.</p>
            </>
          )}
        </div>
      </div>
    </TadkaShell>
  );
}
