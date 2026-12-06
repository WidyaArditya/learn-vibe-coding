// Dummy data for /demo/:theme pages (marketplace screenshots) and the seed script.
import type { InvitationData, WishItem } from "./types";

const img = (id: string, w = 1200, h?: number) =>
  `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}` : ""}&q=70&auto=format&fit=crop`;

const PHOTOS = [
  "1519741497674-611481863552", "1511285560929-80b456fea0bc", "1465495976277-4387d4b0b4c6",
  "1519225421980-715cb0215aed", "1606800052052-a08af7148866", "1583939003579-730e3918a45a",
  "1537633552985-df8429e8048b", "1522673607200-164d1b6ce486", "1460978812857-470ed1c77af0",
  "1507504031003-b417219a0fde", "1532712938310-34cb3982ef74", "1525258946800-98cfd641d0de",
  "1494955870715-979ca4f13bf0",
];

/** A date ~N days in the future so the demo countdown never hits zero. */
function futureDate(days: number): string {
  const d = new Date(Date.now() + days * 86400_000);
  // Round to the next Saturday – weddings are usually on weekends.
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
}

export function demoInvitation(theme = "elegant-gold"): InvitationData {
  const date = futureDate(60);
  return {
    slug: "budi-ani",
    theme,
    status: "active",
    expiresAt: "",
    orderRef: "DEMO",
    groom: {
      name: "Budi Santoso, S.Kom.",
      nickname: "Budi",
      parents: "Bapak Ahmad Santoso & Ibu Siti Rahayu",
      instagram: "budisantoso",
      photo: img(PHOTOS[7]!, 600, 800),
    },
    bride: {
      name: "Ani Lestari, S.E.",
      nickname: "Ani",
      parents: "Bapak Hendra Wijaya & Ibu Dewi Kartika",
      instagram: "anilestari",
      photo: img(PHOTOS[5]!, 600, 800),
    },
    coverPhoto: img(PHOTOS[0]!, 1400),
    heroPhoto: "",
    break1Photo: "",
    break2Photo: "",
    quote:
      "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya diantaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    musicUrl: "",
    giftAddress: "Jl. Melati No. 12, RT 03/RW 05, Kel. Sukamaju, Kec. Cilandak, Jakarta Selatan 12430",
    events: [
      {
        title: "Akad Nikah", date, startTime: "08:00", endTime: "10:00", timezone: "WIB",
        venue: "Masjid Agung Al-Azhar", address: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
        mapsUrl: "",
      },
      {
        title: "Resepsi", date, startTime: "11:00", endTime: "", timezone: "WIB",
        venue: "Gedung Serbaguna Melati", address: "Jl. Melati Raya No. 1, Cilandak, Jakarta Selatan",
        mapsUrl: "",
      },
    ],
    gallery: PHOTOS.slice(1, 10).map((p) => img(p, 900)),
    stories: [
      { year: "2019", title: "Pertama Bertemu", description: "Kami pertama kali bertemu di sebuah acara kampus. Sebuah obrolan singkat yang ternyata menjadi awal dari segalanya." },
      { year: "2022", title: "Menjalin Hubungan", description: "Setelah bersahabat cukup lama, kami memutuskan untuk melangkah lebih jauh dan saling menguatkan." },
      { year: "2025", title: "Lamaran", description: "Dengan restu kedua keluarga, kami resmi bertunangan dan mulai mempersiapkan hari bahagia ini." },
    ],
    gifts: [
      { type: "bank", provider: "BCA", accountNumber: "1234567890", accountName: "Budi Santoso" },
      { type: "bank", provider: "Mandiri", accountNumber: "1230009876543", accountName: "Ani Lestari" },
      { type: "ewallet", provider: "DANA", accountNumber: "081234567890", accountName: "Ani Lestari" },
    ],
  };
}

export function demoWishes(): WishItem[] {
  const ago = (h: number) => new Date(Date.now() - h * 3600_000);
  return [
    { guestName: "Rina & Keluarga", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. 🤍", createdAt: ago(2) },
    { guestName: "Pak Joko", message: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair.", createdAt: ago(9) },
    { guestName: "Dimas (teman kantor)", message: "Akhirnya! Selamat ya Bud, langgeng sampai kakek nenek.", createdAt: ago(30) },
  ];
}
