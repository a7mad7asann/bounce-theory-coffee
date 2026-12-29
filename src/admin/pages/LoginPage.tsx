import { useEffect, useState, type FormEvent } from "react";
import { Lock, Mail, ArrowRight, KeyRound } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { Card, Field, PrimaryButton, SetupNotice, inputClass } from "../components/AdminUI";
import type { AdminRoute } from "../types";

export default function LoginPage({ navigate }: { navigate: (to: AdminRoute) => void }) {
  const { signIn, sendPasswordReset, updatePassword, recovering, configured, session, isAuthorizedAdmin, idleLocked } = useAdminAuth();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const changing = recovering && !!session && isAuthorizedAdmin;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (session && isAuthorizedAdmin && !recovering) {
      navigate("/admin");
    }
  }, [session, isAuthorizedAdmin, recovering, navigate]);

  if (session && isAuthorizedAdmin && !recovering) {
    return null;
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (changing) {
        if (password !== confirmation) {
          setError("كلمتا المرور غير متطابقتين.");
          return;
        }
        const result = await updatePassword(password);
        if (result.error) setError(result.error);
      } else if (mode === "reset") {
        const res = await sendPasswordReset(email);
        if (res.error) setError(res.error);
        else setNotice("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.");
      } else {
        const res = await signIn(email, password);
        if (res.error) setError(res.error);
        // Navigation waits for verified admin membership in the effect above.
      }
    } catch {
      setError("تعذّر الاتصال بالخادم. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5F0] p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/sokoon/Sokoon-Transparent.svg" alt="سُكون" className="h-20 w-auto" />
          <h1 className="mt-3 text-2xl font-bold text-[#38251C]">لوحة إدارة سُكون</h1>
          <p className="mt-1 text-sm text-[#6B5447]">دخول خاص بمالك المتجر فقط (التسجيل العام مغلق)</p>
        </div>

        {!configured && <SetupNotice />}

        {idleLocked && (
          <div className="mb-4 rounded-xl border border-[#AC5725]/30 bg-[#FFF5E7] p-4 text-sm font-semibold text-[#43200E]">
            تم قفل لوحة الإدارة تلقائياً بعد فترة من عدم النشاط لحماية المتجر. سجّل الدخول مرة أخرى للمتابعة.
          </div>
        )}

        {session && !isAuthorizedAdmin && (
          <div className="mb-4 rounded-xl border border-[#9A342A]/30 bg-white p-4 text-sm text-[#7D261D]">
            هذا الحساب مسجل الدخول لكنه غير مضاف في جدول المالكين المصرّح لهم (<code className="font-mono">admin_users</code>).
          </div>
        )}

        <Card className="p-6">
          <form onSubmit={(e) => void submit(e)} className="space-y-4">
            {changing ? (
              <>
                <Field label="كلمة المرور الجديدة">
                  <input type="password" autoComplete="new-password" required minLength={8} dir="ltr"
                    value={password} onChange={e => setPassword(e.target.value)} className={inputClass} />
                </Field>
                <Field label="تأكيد كلمة المرور الجديدة">
                  <input type="password" autoComplete="new-password" required dir="ltr"
                    value={confirmation} onChange={e => setConfirmation(e.target.value)} className={inputClass} />
                </Field>
              </>
            ) : <Field label="البريد الإلكتروني">
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@sokoon.eg"
                  className={`${inputClass} ps-9`}
                />
              </div>
            </Field>}

            {!changing && mode === "login" && (
              <Field label="كلمة المرور">
                <div className="relative">
                  <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} ps-9`}
                  />
                </div>
              </Field>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-[#9A342A]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#7D261D]">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl border border-[#48735A]/30 bg-[#F0F7F3] px-3 py-2 text-xs font-semibold text-[#2E523D]">
                {notice}
              </p>
            )}

            <PrimaryButton type="submit" disabled={busy || !configured} className="w-full min-h-11">
              {changing ? "حفظ كلمة المرور الجديدة" : mode === "login" ? (
                <>
                  <Lock className="size-4" />
                  {busy ? "جاري التحقق…" : "تسجيل الدخول"}
                </>
              ) : (
                <>
                  <KeyRound className="size-4" />
                  {busy ? "جاري الإرسال…" : "إرسال رابط الاستعادة"}
                </>
              )}
            </PrimaryButton>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button hidden={changing}
                type="button"
                onClick={() => { setMode(mode === "login" ? "reset" : "login"); setError(null); setNotice(null); }}
                className="font-semibold text-[#9A572D] hover:underline"
              >
                {mode === "login" ? "نسيت كلمة المرور؟" : "العودة لتسجيل الدخول"}
              </button>
              <a href="/" className="inline-flex items-center gap-1 font-semibold text-[#6B5447] hover:text-[#38251C]">
                <ArrowRight className="size-3.5" />
                الموقع العام
              </a>
            </div>
          </form>
        </Card>

      </div>
    </div>
  );
}
