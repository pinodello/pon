# Coaching Reservation MVP (Next.js + Supabase)

Next.js (App Router) で作成した、コーチング予約システムの最小実装です。

## 現在の構成（要約）

- `app/reservation/page.tsx`: 予約画面（日時枠選択 + フォーム送信）
- `app/api/reservations/route.ts`: 予約作成（POST）と予約一覧（GET）
- `lib/supabase.ts`: Supabaseクライアント初期化
- `lib/reservation.ts`: 予約枠（10:00/11:00/13:00/14:00/15:00）定義

## 要件の実装状況

- `/reservation` で日付・時間枠・名前・メール・メモ入力して予約可能
- 名前/メール必須、メール形式チェック
- `date + time` ユニーク制約を前提に二重予約を防止
- `POST /api/reservations` で予約作成
- `GET /api/reservations` で予約一覧取得（管理用途）
  - `ADMIN_API_KEY` を設定した場合、`x-admin-key` ヘッダー必須

## ローカル起動手順

1. 依存関係をインストール

```bash
npm install
```

2. 環境変数を設定

```bash
cp .env.example .env.local
```

`.env.local` を編集して、Supabase の値を設定してください。

```env
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_API_KEY=change-this-admin-key
```

3. 開発サーバ起動

```bash
npm run dev
```

4. ブラウザで確認

- `http://localhost:3000/reservation`

## Supabase テーブル作成SQL

Supabase SQL Editor で以下を実行してください。

```sql
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time text not null,
  name text not null,
  email text not null,
  memo text,
  created_at timestamptz not null default now()
);

create unique index if not exists reservations_date_time_key
  on public.reservations (date, time);
```

## API 仕様（最小）

### POST `/api/reservations`

- 予約を新規作成
- リクエスト例:

```json
{
  "date": "2026-03-10",
  "time": "10:00",
  "name": "山田 太郎",
  "email": "taro@example.com",
  "memo": "初回相談"
}
```

- 主なレスポンス:
  - `201`: 作成成功
  - `400`: バリデーションエラー
  - `409`: 同一日時の重複予約
  - `500`: サーバエラー

### GET `/api/reservations`

- 予約一覧取得
- クエリ: `?date=YYYY-MM-DD` で日付絞り込み
- `ADMIN_API_KEY` を設定している場合、`x-admin-key` ヘッダー必須
