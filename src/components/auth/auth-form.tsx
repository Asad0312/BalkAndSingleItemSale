"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";
import { loginAction, registerAction, type AuthState } from "@/app/actions/auth";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const { t } = useI18n();
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});
  const [showPassword, setShowPassword] = useState(false);

  const isLogin = mode === "login";

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">
        {isLogin ? t("loginTitle") : t("registerTitle")}
      </h1>
      <p className="mt-2 text-sm text-muted">{isLogin ? t("loginSubtitle") : t("registerSubtitle")}</p>

      <form action={formAction} className="mt-7 space-y-4">
        {next && <input type="hidden" name="next" value={next} />}

        {!isLogin && (
          <>
            <div>
              <label className="label" htmlFor="auth-name">{t("nameLabel")}</label>
              <input
                id="auth-name"
                name="name"
                required
                autoComplete="name"
                className="input"
                placeholder={t("namePlaceholder")}
              />
            </div>
            <div>
              <label className="label" htmlFor="auth-phone">
                {t("phoneLabel")} <span className="font-normal normal-case text-muted">({t("optional")})</span>
              </label>
              <input
                id="auth-phone"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                className="input"
                placeholder={t("phonePlaceholder")}
              />
            </div>
          </>
        )}

        <div>
          <label className="label" htmlFor="auth-email">{t("emailLabel")}</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="input"
            placeholder="you@example.com"
            dir="ltr"
          />
        </div>

        <div>
          <label className="label" htmlFor="auth-password">{t("passwordLabel")}</label>
          <div className="relative">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={isLogin ? "current-password" : "new-password"}
              className="input pe-12"
              placeholder="••••••••"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {!isLogin && <p className="mt-1.5 text-[11px] text-muted">{t("passwordMin")}</p>}
        </div>

        {state.error && (
          <p className="flex items-start gap-2 rounded-xl bg-rose-100 px-3 py-2.5 text-xs font-medium text-rose">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isLogin ? t("loginBtn") : t("registerBtn")}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-muted">
        {isLogin ? t("noAccount") : t("haveAccount")}{" "}
        <Link
          href={`${isLogin ? "/register" : "/login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-forest hover:underline"
        >
          {isLogin ? t("createAccount") : t("login")}
        </Link>
      </p>

      {isLogin && (
        <div className="mt-6 rounded-2xl border border-line bg-cream p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{t("demoTitle")}</p>
          <div className="mt-2 space-y-1.5 text-[11px] text-ink/80">
            <p><span className="font-semibold">{t("demoAdmin")}:</span> <span dir="ltr">admin@bulkly.pk</span> / <span dir="ltr">Admin@12345</span></p>
            <p><span className="font-semibold">{t("demoWholesaler")}:</span> <span dir="ltr">bilal@bulkly.pk</span> / <span dir="ltr">Demo@12345</span></p>
            <p><span className="font-semibold">Pending wholesale:</span> <span dir="ltr">sana@bulkly.pk</span> / <span dir="ltr">Demo@12345</span></p>
          </div>
        </div>
      )}
    </div>
  );
}
