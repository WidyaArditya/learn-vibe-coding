import { h, raw } from "../jsx";
import { Base, icon } from "./layouts/base";
import { themes } from "./themes";
import { env } from "../env";
import { formatRupiah } from "../lib/format";

// Edit packages/prices here.
const PACKAGES = [
  {
    name: "Basic", price: 49000, period: "aktif 6 bulan", highlight: false,
    features: ["1 tema pilihan", "Nama tamu personal (?to=)", "RSVP & ucapan", "Countdown & Google Maps", "Galeri hingga 6 foto"],
  },
  {
    name: "Premium", price: 99000, period: "aktif 12 bulan", highlight: true,
    features: ["Semua fitur Basic", "Galeri hingga 20 foto", "Musik latar", "Amplop digital (rekening & e-wallet)", "Love story", "Generator link tamu WhatsApp"],
  },
  {
    name: "Exclusive", price: 149000, period: "aktif 12 bulan", highlight: false,
    features: ["Semua fitur Premium", "Revisi sepuasnya", "Prioritas pengerjaan 1×24 jam", "Galeri hingga 30 foto", "Bantuan input data oleh admin"],
  },
];

const FAQ = [
  ["Berapa lama proses pembuatan?", "Setelah data lengkap, undangan siap dalam 1–2 hari kerja (Exclusive: 1×24 jam)."],
  ["Apakah bisa menuliskan nama tamu?", "Bisa. Setiap tamu mendapat link personal, contoh: /u/budi-ani?to=Pak+Joko. Tersedia generator link + teks WhatsApp."],
  ["Bagaimana cara memesan?", "Checkout di Shopee/Tokopedia/TikTok Shop kami, atau langsung chat WhatsApp. Lalu kirim data mempelai & foto."],
  ["Apakah bisa diedit sendiri?", "Bisa. Kami kirimkan link edit khusus untuk mengisi data dan foto sendiri."],
];

export function Landing() {
  const wa = (text: string) => `https://wa.me/${env.SELLER_WHATSAPP}?text=${encodeURIComponent(text)}`;
  const list = Object.values(themes);
  return (
    <Base
      title={`${env.BRAND_NAME} — Undangan Pernikahan Digital`}
      description="Undangan pernikahan digital elegan dengan animasi, RSVP, amplop digital, dan link nama tamu. Siap dibagikan via WhatsApp."
    >
      <header class="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-stone-200">
        <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <a href="/" class="font-serif text-lg font-semibold">{env.BRAND_NAME}</a>
          <nav class="flex items-center gap-5 text-sm">
            <a href="#tema" class="hidden sm:inline hover:text-brand-600">Tema</a>
            <a href="#harga" class="hidden sm:inline hover:text-brand-600">Harga</a>
            <a href="#faq" class="hidden sm:inline hover:text-brand-600">FAQ</a>
            <a href={wa("Halo, saya mau tanya undangan digital")} target="_blank" rel="noopener" class="px-4 py-2 rounded-full bg-brand-500 text-white hover:bg-brand-600">Pesan</a>
          </nav>
        </div>
      </header>

      <section class="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
        <div class="max-w-6xl mx-auto px-4 py-20 sm:py-28 text-center">
          <p class="font-script text-5xl sm:text-6xl text-brand-500">Undangan Digital</p>
          <h1 class="mt-4 font-serif text-3xl sm:text-5xl font-semibold leading-tight max-w-3xl mx-auto">
            Undangan pernikahan elegan, siap dibagikan lewat WhatsApp
          </h1>
          <p class="mt-5 text-stone-500 max-w-xl mx-auto">
            Animasi halus, nama tamu personal, RSVP, ucapan & doa, amplop digital, musik, galeri, dan peta lokasi, semua dalam satu link.
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#tema" class="px-6 py-3 rounded-full bg-brand-500 text-white font-medium hover:bg-brand-600">Lihat Tema</a>
            <a href={wa("Halo, saya mau pesan undangan digital")} target="_blank" rel="noopener" class="px-6 py-3 rounded-full border border-brand-500 text-brand-600 font-medium hover:bg-brand-50">
              Chat WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section id="tema" class="max-w-6xl mx-auto px-4 py-16">
        <h2 class="font-serif text-3xl font-semibold text-center">Pilihan Tema</h2>
        <p class="text-center text-stone-500 mt-2">Klik untuk melihat demo langsung. Paling bagus dibuka dari HP.</p>
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(({ config: t }) => (
            <a href={`/demo/${t.id}?to=Tamu+Spesial`} target="_blank" class="group block rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition">
              <div class="aspect-[4/5] relative flex flex-col items-center justify-center text-center p-6" style={`background:${t.swatch};color:${t.vars["--accent"]}`}>
                <div class="w-28 opacity-90">{raw(t.ornaments.crest ?? t.ornaments.divider)}</div>
                <p class="mt-3 text-xs tracking-[.3em] uppercase" style={`color:${t.vars["--text"]}`}>The Wedding of</p>
                <p class="text-5xl mt-1" style={`font-family:${t.vars["--font-script"]}`}>Budi &amp; Ani</p>
                <link rel="stylesheet" href={t.fontsHref} />
                <span class="absolute bottom-4 px-4 py-2 rounded-full text-xs font-medium bg-white/90 text-stone-800 opacity-0 group-hover:opacity-100 transition">Lihat Demo →</span>
              </div>
              <div class="p-5">
                <h3 class="font-semibold">{t.name}</h3>
                <p class="text-sm text-stone-500 mt-1">{t.tagline}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section class="bg-white border-y border-stone-200">
        <div class="max-w-6xl mx-auto px-4 py-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Nama Tamu Personal", "Setiap tamu disapa dengan namanya sendiri.", '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>'],
            ["RSVP & Ucapan", "Konfirmasi kehadiran & doa tersimpan otomatis.", '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'],
            ["Amplop Digital", "Rekening bank & e-wallet dengan tombol salin.", '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'],
            ["Animasi Elegan", "Parallax & transisi halus, ringan di HP.", '<path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8L4 8.8h6.1z"/>'],
          ].map(([t, d, p]) => (
            <div>
              <div class="w-10 h-10 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">{icon(p!, "w-5 h-5")}</div>
              <h3 class="mt-3 font-semibold">{t}</h3>
              <p class="text-sm text-stone-500 mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="harga" class="max-w-6xl mx-auto px-4 py-16">
        <h2 class="font-serif text-3xl font-semibold text-center">Paket Harga</h2>
        <p class="text-center text-stone-500 mt-2">Pembayaran via marketplace atau transfer.</p>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          {PACKAGES.map((p) => (
            <div class={`rounded-2xl p-7 bg-white border ${p.highlight ? "border-brand-500 shadow-xl ring-1 ring-brand-500 relative" : "border-stone-200"}`}>
              {p.highlight && <span class="absolute -top-3 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded-full bg-brand-500 text-white">Terlaris</span>}
              <h3 class="font-semibold text-lg">{p.name}</h3>
              <p class="mt-3"><span class="text-3xl font-bold">{formatRupiah(p.price)}</span></p>
              <p class="text-sm text-stone-500">{p.period}</p>
              <ul class="mt-6 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li class="flex gap-2"><span class="text-brand-500">✓</span>{f}</li>
                ))}
              </ul>
              <a href={wa(`Halo, saya mau pesan undangan digital paket ${p.name}`)} target="_blank" rel="noopener"
                class={`mt-7 block text-center py-3 rounded-full font-medium ${p.highlight ? "bg-brand-500 text-white hover:bg-brand-600" : "border border-stone-300 hover:border-brand-500 hover:text-brand-600"}`}>
                Pesan {p.name}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" class="bg-white border-t border-stone-200">
        <div class="max-w-3xl mx-auto px-4 py-16">
          <h2 class="font-serif text-3xl font-semibold text-center">Pertanyaan Umum</h2>
          <div class="mt-8 divide-y divide-stone-200">
            {FAQ.map(([q, a]) => (
              <details class="py-4 group">
                <summary class="cursor-pointer font-medium flex justify-between">{q}<span class="text-brand-500 group-open:rotate-45 transition">+</span></summary>
                <p class="mt-2 text-sm text-stone-500">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer class="py-10 text-center text-sm text-stone-500">
        © {new Date().getFullYear()} {env.BRAND_NAME} · <a href={wa("Halo")} class="hover:text-brand-600">WhatsApp</a>
      </footer>

      <a href={wa("Halo, saya mau pesan undangan digital")} target="_blank" rel="noopener" aria-label="Chat WhatsApp"
        class="fixed right-4 bottom-4 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-105 transition">
        {raw('<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>')}
      </a>
    </Base>
  );
}
