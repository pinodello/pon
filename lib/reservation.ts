export const RESERVATION_SLOTS = ["10:00", "11:00", "13:00", "14:00", "15:00"] as const;

export type ReservationSlot = (typeof RESERVATION_SLOTS)[number];

export type Reservation = {
  id: string;
  date: string;
  time: ReservationSlot | string;
  name: string;
  email: string;
  memo: string | null;
  created_at: string;
};
