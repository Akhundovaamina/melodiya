"use client";
// Ziyarətçi göndərişləri — brauzerdən birbaşa Supabase-ə.
// RLS: ziyarətçi yalnız INSERT edə bilər; konsert qeydiyyatı limit yoxlayan funksiya ilə.
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { TrialRequestInput, ConcertRegistrationInput, TeacherMessageInput } from "@/types";

export async function submitTrialRequest(input: TrialRequestInput): Promise<{ ok: true }> {
  const { error } = await supabaseBrowser().from("trial_requests").insert({
    for_whom: input.for_whom,
    name: input.name,
    phone: input.phone,
    child_name: input.child_name ?? null,
    child_age: input.child_age ?? null,
    age_group: input.age_group,
    instrument_slug: input.instrument_slug || null,
    preferred_time: input.preferred_time,
    format: input.format ?? "individual",
    lessons_per_week: input.lessons_per_week ?? 2,
    consent: input.consent,
  });
  if (error) throw error;
  return { ok: true };
}

export async function submitConcertRegistration(input: ConcertRegistrationInput): Promise<{ ok: true; ticket: string; waitlist: boolean; seatsLeft: number }> {
  const { data, error } = await supabaseBrowser().rpc("register_for_concert", {
    p_concert: input.concert_id, p_name: input.name, p_phone: input.phone, p_seats: input.seats,
  });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return { ok: true, ticket: row.ticket_no, waitlist: row.waitlist, seatsLeft: row.seats_left };
}

export async function submitTeacherMessage(input: TeacherMessageInput): Promise<{ ok: true }> {
  const { error } = await supabaseBrowser().from("teacher_messages").insert({
    teacher_id: input.teacher_id, name: input.name, phone: input.phone, message: input.message,
  });
  if (error) throw error;
  return { ok: true };
}
