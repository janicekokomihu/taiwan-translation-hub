"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ROLES, type Role } from "@/lib/roles";

export type AdminState = { status: "idle" | "done" | "failed"; message?: string };

/** 核准或婉拒主筆申請。權限由資料庫函式 review_writer_application 檢查（領域顧問、管理員） */
export async function reviewApplication(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const id = Number(formData.get("id"));
  const approve = formData.get("decision") === "approve";
  const note = String(formData.get("note") ?? "").slice(0, 1000);
  if (!Number.isInteger(id)) return { status: "failed" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_writer_application", { app_id: id, approve, note });
  if (error) return { status: "failed", message: error.message };
  revalidatePath("/admin");
  return { status: "done" };
}

/** 變更成員角色。權限由資料庫函式 set_member_role 檢查（不能改自己；顧問只能指派到審閱者） */
export async function changeRole(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const target = String(formData.get("target") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!/^[0-9a-f-]{36}$/.test(target) || !ROLES.includes(role)) return { status: "failed" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_member_role", { target, new_role: role });
  if (error) return { status: "failed", message: error.message };
  revalidatePath("/admin");
  return { status: "done" };
}
