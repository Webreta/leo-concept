"use client";

import { useActionState } from "react";
import {
  changePassword,
  type PasswordState,
} from "@/app/admin/(panel)/ayarlar/actions";
import { Field, inputCls, SubmitButton } from "@/components/admin/ui";

const initialState: PasswordState = {};

export default function PasswordForm() {
  const [state, formAction] = useActionState(changePassword, initialState);

  return (
    <form
      action={formAction}
      className="mt-10 max-w-2xl space-y-4 border border-sand bg-white p-6"
    >
      <h2 className="text-lg">Şifre Değiştir</h2>
      <Field label="Mevcut Şifre">
        <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Yeni Şifre (en az 10 karakter)">
          <input name="next" type="password" required minLength={10} autoComplete="new-password" className={inputCls} />
        </Field>
        <Field label="Yeni Şifre (tekrar)">
          <input name="repeat" type="password" required minLength={10} autoComplete="new-password" className={inputCls} />
        </Field>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-700">Şifreniz değiştirildi.</p>
      )}
      <SubmitButton>Şifreyi Değiştir</SubmitButton>
    </form>
  );
}
