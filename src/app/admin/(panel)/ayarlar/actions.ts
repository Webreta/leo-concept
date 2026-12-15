"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type PasswordState = { success?: boolean; error?: string };

export async function changePassword(
  _prev: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const repeat = String(formData.get("repeat") ?? "");

  if (next.length < 10) return { error: "Yeni şifre en az 10 karakter olmalı" };
  if (next !== repeat) return { error: "Yeni şifreler birbiriyle aynı değil" };

  const user = await prisma.adminUser.findUnique({
    where: { id: session.userId },
  });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { error: "Mevcut şifre hatalı" };
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  return { success: true };
}
