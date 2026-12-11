export type Student = {
  id: string;
  name: string;
  code: string;
  phone: string;
  university: string;
  college: string;
  year: string;
  pickup: string;
  line_id: string | null;
  subscription: string;
  paid: number;
  balance: number;
  date_from: string | null;
  date_to: string | null;
  active: boolean;
  expires: string;
};

export type Line = {
  id: string;
  name: string;
  from_location: string;
  to_location: string;
  pickup: string;
  price_day: number;
  price_term: number;
  price_10: number;
  active: boolean;
};

export type BusItem = {
  id: string;
  number: string;
  capacity: number;
  from_location: string;
  to_location: string;
  pickup: string;
  line_id: string | null;
};

export type Trip = {
  id: string;
  bus_number: string;
  date_label: string;
  date_text: string;
  time: string;
  kind: string;
  price_day: number;
  price_term: number;
  pickup: string;
  capacity: number;
  university: string;
  line_id: string | null;
};

export type Booking = {
  id: string;
  trip_id: string;
  student_code: string;
  student_name: string;
  booking_code: string;
  status: string;
  pickup: string;
  bus_number: string;
  date_label: string;
  time: string;
  kind: string;
  scanned: boolean;
  scanned_at: string | null;
  created_at?: string;
};

export type Payment = {
  id: string;
  student_code: string;
  student_name: string;
  amount: number;
  type: string;
  method: string;
  date_from: string;
  date_to: string;
  time: string;
};