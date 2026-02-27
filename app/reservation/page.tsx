"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { RESERVATION_SLOTS } from "@/lib/reservation";

type ReservationForm = {
  date: string;
  time: string;
  name: string;
  email: string;
  memo: string;
};

const today = new Date().toISOString().slice(0, 10);

export default function ReservationPage() {
  const [form, setForm] = useState<ReservationForm>({
    date: today,
    time: "",
    name: "",
    email: "",
    memo: "",
  });
  const [reservedTimes, setReservedTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const fetchSlots = async () => {
      if (!form.date) return;
      setLoadingSlots(true);
      try {
        const response = await fetch(`/api/reservations?date=${form.date}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "予約枠の取得に失敗しました。");
        const times: string[] = data.reservations.map((reservation: { time: string }) => reservation.time);
        setReservedTimes(times);
        if (times.includes(form.time)) {
          setForm((prev) => ({ ...prev, time: "" }));
        }
      } catch (error) {
        setMessage({
          type: "error",
          text: error instanceof Error ? error.message : "予約枠の取得中にエラーが発生しました。",
        });
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [form.date]);

  const availableSlots = useMemo(
    () => RESERVATION_SLOTS.map((slot) => ({ slot, reserved: reservedTimes.includes(slot) })),
    [reservedTimes],
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);

    if (!form.time) {
      setMessage({ type: "error", text: "時間枠を選択してください。" });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "予約作成に失敗しました。");

      setMessage({ type: "success", text: "予約が完了しました。確認メールは後続実装で追加予定です。" });
      setForm((prev) => ({ ...prev, time: "", name: "", email: "", memo: "" }));
      setReservedTimes((prev) => [...prev, form.time]);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "予約作成中にエラーが発生しました。",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <div className="card">
        <h1>コーチング予約</h1>

        <form onSubmit={submit}>
          <label htmlFor="date">日付</label>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
            min={today}
            required
          />

          <label>時間枠</label>
          {loadingSlots ? (
            <p>予約枠を読み込み中...</p>
          ) : (
            <div className="slot-grid">
              {availableSlots.map(({ slot, reserved }) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot ${form.time === slot ? "selected" : ""}`}
                  disabled={reserved}
                  onClick={() => setForm((prev) => ({ ...prev, time: slot }))}
                >
                  {slot}
                  {reserved ? " (予約済)" : ""}
                </button>
              ))}
            </div>
          )}

          <label htmlFor="name">名前</label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />

          <label htmlFor="email">メール</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            required
          />

          <label htmlFor="memo">メモ（任意）</label>
          <textarea
            id="memo"
            rows={3}
            value={form.memo}
            onChange={(event) => setForm((prev) => ({ ...prev, memo: event.target.value }))}
          />

          <div style={{ marginTop: 16 }}>
            <button className="primary" type="submit" disabled={submitting}>
              {submitting ? "送信中..." : "予約する"}
            </button>
          </div>
        </form>

        {message && <div className={`message ${message.type}`}>{message.text}</div>}
      </div>
    </main>
  );
}
