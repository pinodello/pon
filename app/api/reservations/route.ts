import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminSupabase } from "@/lib/supabase";
import { RESERVATION_SLOTS } from "@/lib/reservation";

const reservationSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateはYYYY-MM-DD形式で指定してください。"),
  time: z.enum(RESERVATION_SLOTS, {
    errorMap: () => ({ message: `timeは${RESERVATION_SLOTS.join(", ")}のいずれかを指定してください。` }),
  }),
  name: z.string().trim().min(1, "名前は必須です。"),
  email: z.string().trim().email("メール形式が正しくありません。"),
  memo: z.string().trim().max(1000, "メモは1000文字以内で入力してください。").optional().or(z.literal("")),
});

const hasAdminAccess = (request: NextRequest) => {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) return true;
  return request.headers.get("x-admin-key") === adminKey;
};

const isUniqueViolation = (code?: string | null) => code === "23505";

export async function GET(request: NextRequest) {
  if (!hasAdminAccess(request)) {
    return NextResponse.json({ error: "管理者権限がありません。" }, { status: 401 });
  }

  const date = request.nextUrl.searchParams.get("date");

  let query = adminSupabase
    .from("reservations")
    .select("id, date, time, name, email, memo, created_at")
    .order("date", { ascending: true })
    .order("time", { ascending: true });

  if (date) {
    query = query.eq("date", date);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      {
        error: "予約一覧の取得に失敗しました。",
        details: error.message,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ reservations: data ?? [] }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = reservationSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "入力値が不正です。",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const payload = {
    ...parsed.data,
    memo: parsed.data.memo || null,
  };

  const { data, error } = await adminSupabase
    .from("reservations")
    .insert(payload)
    .select("id, date, time, name, email, memo, created_at")
    .single();

  if (error) {
    if (isUniqueViolation(error.code)) {
      return NextResponse.json(
        {
          error: "この日時はすでに予約済みです。別の時間枠を選択してください。",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        error: "予約作成に失敗しました。",
        details: error.message,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ reservation: data }, { status: 201 });
}
