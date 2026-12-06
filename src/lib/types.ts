// The single data shape shared by the admin form, the DB layer and every theme.

export type Timezone = "WIB" | "WITA" | "WIT";

export interface Person {
  name: string;
  nickname: string;
  parents: string; // e.g. "Bapak Ahmad & Ibu Siti"
  instagram: string; // without @
  photo: string;
}

export interface EventItem {
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM or "" (= Selesai)
  timezone: Timezone;
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface StoryItem {
  year: string;
  title: string;
  description: string;
}

export interface GiftItem {
  type: "bank" | "ewallet";
  provider: string;
  accountNumber: string;
  accountName: string;
}

export interface InvitationData {
  id?: number;
  slug: string;
  theme: string;
  status: "draft" | "active";
  expiresAt: string; // YYYY-MM-DD or ""
  orderRef: string;
  groom: Person;
  bride: Person;
  coverPhoto: string;
  heroPhoto: string; // "" = gallery[0]
  break1Photo: string; // "" = gallery[1]
  break2Photo: string; // "" = gallery[2]
  quote: string;
  quoteSource: string;
  musicUrl: string;
  giftAddress: string;
  events: EventItem[];
  gallery: string[];
  stories: StoryItem[];
  gifts: GiftItem[];
}

export interface WishItem {
  guestName: string;
  message: string;
  createdAt: Date;
}

/** Props every theme component receives. */
export interface ThemeProps {
  inv: InvitationData;
  wishes: WishItem[];
  guest: string | null;
  mode: "live" | "demo" | "preview";
}

export const GIFT_PROVIDERS = {
  bank: ["BCA", "Mandiri", "BRI", "BNI", "BSI", "CIMB Niaga", "Permata", "BTN", "Lainnya"],
  ewallet: ["DANA", "OVO", "GoPay", "ShopeePay", "LinkAja"],
} as const;
