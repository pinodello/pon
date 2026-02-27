import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <div className="card">
        <h1>Coaching予約システム MVP</h1>
        <p>予約ページから日付・時間枠を選んで予約できます。</p>
        <Link href="/reservation">/reservation へ移動</Link>
      </div>
    </main>
  );
}
