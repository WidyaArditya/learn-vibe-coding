/**
 * Invitation editor, shared by the admin (create/edit) and the customer
 * self-edit link (/edit/:token). Uploads and repeaters are handled by
 * public/js/admin.js.
 */
import { h, Fragment, type Child } from "../../jsx";
import { AdminLayout, btn, btnPrimary, inputCls } from "./layout";
import { themes } from "../themes";
import { GIFT_PROVIDERS, type EventItem, type GiftItem, type InvitationData, type StoryItem } from "../../lib/types";

type Mode = "new" | "edit" | "customer";

function Field(p: {
  label: string; name: string; value?: string; type?: string; placeholder?: string;
  required?: boolean; hint?: string; textarea?: boolean; rows?: number; class?: string;
}) {
  return (
    <label class={`block text-sm ${p.class ?? ""}`}>
      <span class="text-stone-600">{p.label}{p.required && <span class="text-rose-500"> *</span>}</span>
      {p.textarea ? (
        <textarea class={`${inputCls} mt-1`} name={p.name} rows={p.rows ?? 3} placeholder={p.placeholder}>{p.value ?? ""}</textarea>
      ) : (
        <input class={`${inputCls} mt-1`} type={p.type ?? "text"} name={p.name} value={p.value ?? ""}
          placeholder={p.placeholder} required={p.required} />
      )}
      {p.hint && <span class="block text-xs text-stone-400 mt-1">{p.hint}</span>}
    </label>
  );
}

function Card(p: { title: string; children?: Child; error?: string; id?: string; desc?: string }) {
  return (
    <section id={p.id} class="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 scroll-mt-20">
      <h2 class="font-semibold">{p.title}</h2>
      {p.desc && <p class="text-xs text-stone-400 mt-0.5">{p.desc}</p>}
      {p.error && <p class="mt-3 text-sm rounded-lg bg-rose-50 text-rose-700 px-3 py-2">{p.error}</p>}
      <div class="mt-4 space-y-4">{p.children}</div>
    </section>
  );
}

/** Single image/audio upload with preview. Value is kept in a hidden input. */
function Upload(p: { label: string; name: string; value: string; kind?: "image" | "audio"; hint?: string }) {
  const kind = p.kind ?? "image";
  return (
    <div class="text-sm" data-upload={kind}>
      <span class="text-stone-600">{p.label}</span>
      <div class="mt-1 flex items-center gap-3">
        {kind === "image" ? (
          <img data-preview src={p.value || undefined} class={`w-20 h-20 rounded-lg object-cover border border-stone-200 bg-stone-100 ${p.value ? "" : "hidden"}`} alt="" />
        ) : (
          <audio data-preview src={p.value || undefined} controls class={`h-10 ${p.value ? "" : "hidden"}`}></audio>
        )}
        <div class="flex flex-col gap-1.5">
          <label class={`${btn} cursor-pointer`}>
            <input type="file" class="hidden" accept={kind === "image" ? "image/*" : "audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,.mp3,.m4a"} />
            <span data-label>{p.value ? "Ganti" : "Pilih file"}</span>
          </label>
          <button type="button" data-clear class={`text-xs text-rose-500 hover:underline text-left ${p.value ? "" : "hidden"}`}>Hapus</button>
        </div>
      </div>
      <input type="hidden" name={p.name} value={p.value} />
      {p.hint && <span class="block text-xs text-stone-400 mt-1">{p.hint}</span>}
    </div>
  );
}

const removeBtn = <button type="button" data-remove class="text-xs text-rose-500 hover:underline">Hapus</button>;

function EventRow({ i, e }: { i: number | string; e: Partial<EventItem> }) {
  const n = (k: string) => `events[${i}][${k}]`;
  return (
    <div data-row class="rounded-lg border border-stone-200 p-4 grid gap-3 sm:grid-cols-2">
      <Field label="Nama acara" name={n("title")} value={e.title} placeholder="Akad Nikah / Resepsi / Pemberkatan" />
      <Field label="Tanggal" name={n("date")} value={e.date} type="date" />
      <div class="grid grid-cols-3 gap-2">
        <Field label="Mulai" name={n("start_time")} value={e.startTime} type="time" />
        <Field label="Selesai" name={n("end_time")} value={e.endTime} type="time" hint="Kosong = Selesai" />
        <label class="block text-sm"><span class="text-stone-600">Zona</span>
          <select name={n("timezone")} class={`${inputCls} mt-1`}>
            {["WIB", "WITA", "WIT"].map((z) => <option value={z} selected={e.timezone === z}>{z}</option>)}
          </select>
        </label>
      </div>
      <Field label="Tempat" name={n("venue")} value={e.venue} placeholder="Gedung / Masjid / Rumah" />
      <Field label="Alamat" name={n("address")} value={e.address} textarea rows={2} class="sm:col-span-2" />
      <Field label="Link Google Maps (opsional)" name={n("maps_url")} value={e.mapsUrl} placeholder="https://maps.app.goo.gl/…" hint="Jika kosong, link dibuat otomatis dari alamat." />
      <div class="flex items-end justify-end">{removeBtn}</div>
    </div>
  );
}

function StoryRow({ i, s }: { i: number | string; s: Partial<StoryItem> }) {
  const n = (k: string) => `stories[${i}][${k}]`;
  return (
    <div data-row class="rounded-lg border border-stone-200 p-4 grid gap-3 sm:grid-cols-[120px_1fr]">
      <Field label="Tahun" name={n("year")} value={s.year} placeholder="2020" />
      <Field label="Judul" name={n("title")} value={s.title} placeholder="Pertama Bertemu" />
      <Field label="Cerita" name={n("description")} value={s.description} textarea rows={2} class="sm:col-span-2" />
      <div class="sm:col-span-2 text-right">{removeBtn}</div>
    </div>
  );
}

function GiftRow({ i, g }: { i: number | string; g: Partial<GiftItem> }) {
  const n = (k: string) => `gifts[${i}][${k}]`;
  const all = [...GIFT_PROVIDERS.bank, ...GIFT_PROVIDERS.ewallet];
  return (
    <div data-row class="rounded-lg border border-stone-200 p-4 grid gap-3 sm:grid-cols-4">
      <label class="block text-sm"><span class="text-stone-600">Jenis</span>
        <select name={n("type")} class={`${inputCls} mt-1`}>
          <option value="bank" selected={g.type !== "ewallet"}>Bank</option>
          <option value="ewallet" selected={g.type === "ewallet"}>E-Wallet</option>
        </select>
      </label>
      <label class="block text-sm"><span class="text-stone-600">Bank / E-Wallet</span>
        <input class={`${inputCls} mt-1`} name={n("provider")} value={g.provider ?? ""} list="providers" placeholder="BCA" />
      </label>
      <Field label="No. rekening / HP" name={n("account_number")} value={g.accountNumber} />
      <Field label="Atas nama" name={n("account_name")} value={g.accountName} />
      <datalist id="providers">{all.map((p) => <option value={p} />)}</datalist>
      <div class="sm:col-span-4 text-right">{removeBtn}</div>
    </div>
  );
}

function Repeater(p: { name: string; addLabel: string; rows: Child[]; template: Child }) {
  return (
    <div data-repeater={p.name} data-next={p.rows.length}>
      <div data-rows class="space-y-3">{p.rows}</div>
      <template>{p.template}</template>
      <button type="button" data-add class={`${btn} mt-3`}>+ {p.addLabel}</button>
    </div>
  );
}

export function InvitationForm(props: {
  mode: Mode;
  data: InvitationData;
  errors?: Record<string, string>;
  action: string;
  uploadUrl: string;
  flash?: string;
  editUrl?: string;
}) {
  const { data: d, errors = {}, mode } = props;
  const isAdmin = mode !== "customer";
  const title = mode === "new" ? "Undangan Baru" : `${d.groom.nickname || "?"} & ${d.bride.nickname || "?"}`;
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <AdminLayout title={title} flash={props.flash} customer={!isAdmin}>
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          {isAdmin && <a href="/admin" class="text-sm text-stone-500 hover:text-brand-600">← Dashboard</a>}
          <h1 class="text-xl font-semibold">{title}</h1>
        </div>
        {mode !== "new" && d.id && (
          <div class="flex flex-wrap gap-2">
            <a class={btn} href={isAdmin ? `/admin/invitations/${d.id}/preview` : `${props.action}/preview`} target="_blank">Pratinjau</a>
            {isAdmin && <a class={btn} href={`/admin/invitations/${d.id}/guests`}>Link Tamu</a>}
            {isAdmin && <a class={btn} href={`/admin/invitations/${d.id}/responses`}>RSVP & Ucapan</a>}
          </div>
        )}
      </div>

      {hasErrors && (
        <div class="mb-6 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-sm">
          Periksa kembali isian yang ditandai merah di bawah.
        </div>
      )}

      <form method="post" action={props.action} class="space-y-6" data-upload-url={props.uploadUrl} id="inv-form">
        {isAdmin && (
          <Card title="Pengaturan" error={errors.slug}>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm">
                <span class="text-stone-600">Slug (alamat undangan)<span class="text-rose-500"> *</span></span>
                <div class="mt-1 flex rounded-lg border border-stone-300 focus-within:ring-2 focus-within:ring-brand-500/40 overflow-hidden">
                  <span class="px-3 py-2 bg-stone-50 text-stone-400 text-sm border-r border-stone-300">/u/</span>
                  <input name="slug" value={d.slug} required pattern="[a-z0-9][a-z0-9\-]{1,98}[a-z0-9]" class="flex-1 px-3 py-2 text-sm outline-none" placeholder="budi-ani" data-slug />
                </div>
              </label>
              <label class="block text-sm"><span class="text-stone-600">Status</span>
                <select name="status" class={`${inputCls} mt-1`}>
                  <option value="draft" selected={d.status === "draft"}>Draft (belum bisa dibuka tamu)</option>
                  <option value="active" selected={d.status === "active"}>Aktif (publik)</option>
                </select>
              </label>
              <Field label="Aktif sampai" name="expires_at" type="date" value={d.expiresAt} hint="Kosongkan jika tidak ada batas. Paket 6/12 bulan." />
              <Field label="No. order marketplace" name="order_ref" value={d.orderRef} placeholder="SHOPEE-2412XXXX" />
            </div>
            {props.editUrl && (
              <div class="text-sm bg-stone-50 rounded-lg p-3 flex flex-wrap items-center gap-2">
                <span class="text-stone-500">Link edit untuk customer:</span>
                <code class="text-xs break-all">{props.editUrl}</code>
                <button type="button" class={btn} data-copy={props.editUrl}>Salin</button>
              </div>
            )}
          </Card>
        )}

        <Card title="Tema" error={errors.theme}>
          <div class="grid gap-3 grid-cols-2 sm:grid-cols-3">
            {Object.values(themes).map(({ config: t }) => (
              <label class="cursor-pointer">
                <input type="radio" name="theme" value={t.id} checked={d.theme === t.id} class="peer sr-only" required />
                <div class="rounded-xl border-2 border-transparent peer-checked:border-brand-500 overflow-hidden ring-1 ring-stone-200">
                  <div class="h-20" style={`background:${t.swatch}`}></div>
                  <div class="p-2 text-sm font-medium flex items-center justify-between">
                    {t.name}
                    <a href={`/demo/${t.id}`} target="_blank" class="text-xs text-brand-600 font-normal hover:underline">demo</a>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </Card>

        <div class="grid gap-6 lg:grid-cols-2">
          {(["groom", "bride"] as const).map((p) => {
            const person = d[p];
            const label = p === "groom" ? "Mempelai Pria" : "Mempelai Wanita";
            return (
              <Card title={label} error={errors[p]}>
                <Field label="Nama lengkap (dengan gelar)" name={`${p}_name`} value={person.name} required placeholder={p === "groom" ? "Budi Santoso, S.Kom." : "Ani Lestari, S.E."} />
                <Field label="Nama panggilan" name={`${p}_nickname`} value={person.nickname} required placeholder={p === "groom" ? "Budi" : "Ani"} />
                <Field label="Nama orang tua" name={`${p}_parents`} value={person.parents} placeholder="Bapak Ahmad & Ibu Siti" hint={`Tampil: "${p === "groom" ? "Putra" : "Putri"} dari …"`} />
                <Field label="Instagram (tanpa @)" name={`${p}_instagram`} value={person.instagram} />
                <Upload label="Foto" name={`${p}_photo`} value={person.photo} hint="Potret, otomatis dikompres." />
              </Card>
            );
          })}
        </div>

        <Card title="Foto Halaman" desc="Foto latar tiap bagian undangan. Boleh dikosongkan: otomatis memakai foto galeri.">
          <div class="grid gap-5 sm:grid-cols-2">
            <Upload label="1. Sampul (layar pembuka)" name="cover_photo" value={d.coverPhoto} hint="Juga dipakai untuk preview link WhatsApp. Kosong = foto galeri ke-1." />
            <Upload label="2. Latar hero (setelah undangan dibuka)" name="hero_photo" value={d.heroPhoto} hint="Kosong = foto galeri ke-1." />
            <Upload label="3. Foto selingan 1 (sebelum Acara)" name="break1_photo" value={d.break1Photo} hint="Foto lebar dengan efek parallax. Kosong = foto galeri ke-2." />
            <Upload label="4. Foto selingan 2 (sebelum RSVP)" name="break2_photo" value={d.break2Photo} hint="Foto lebar dengan efek parallax. Kosong = foto galeri ke-3." />
          </div>
          <p class="text-xs text-stone-400">Foto mempelai diatur di kartu Mempelai Pria / Wanita di atas.</p>
        </Card>

        <Card title="Kutipan & Musik">
          <Field label="Kutipan / ayat" name="quote" value={d.quote} textarea rows={3} />
          <Field label="Sumber kutipan" name="quote_source" value={d.quoteSource} placeholder="QS. Ar-Rum: 21" />
          <Upload label="Musik latar (MP3, maks 10 MB)" name="music_url" value={d.musicUrl} kind="audio" />
        </Card>

        <Card title="Acara" error={errors.events} id="events" desc="Acara pertama dipakai untuk countdown.">
          <Repeater
            name="events"
            addLabel="Tambah acara"
            rows={(d.events.length ? d.events : [{} as EventItem]).map((e, i) => <EventRow i={i} e={e} />)}
            template={<EventRow i="__i__" e={{ timezone: "WIB" }} />}
          />
        </Card>

        <Card title="Galeri Foto" desc="Maksimal 30 foto. Foto ke-1 s.d. ke-3 juga menjadi latar otomatis jika Foto Halaman dikosongkan.">
          <div id="gallery-list" class="grid grid-cols-3 sm:grid-cols-6 gap-3" data-next={d.gallery.length}>
            {d.gallery.map((url, i) => (
              <div data-row class="relative group">
                <img src={url} class="w-full aspect-square object-cover rounded-lg border border-stone-200" alt="" />
                <input type="hidden" name={`gallery[${i}]`} value={url} />
                <button type="button" data-remove class="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs">×</button>
              </div>
            ))}
          </div>
          <label class={`${btn} cursor-pointer`}>
            <input type="file" accept="image/*" multiple class="hidden" id="gallery-input" />
            + Upload foto
          </label>
          <span id="gallery-status" class="text-xs text-stone-400 ml-2"></span>
        </Card>

        <Card title="Love Story (opsional)">
          <Repeater
            name="stories"
            addLabel="Tambah cerita"
            rows={d.stories.map((s, i) => <StoryRow i={i} s={s} />)}
            template={<StoryRow i="__i__" s={{}} />}
          />
        </Card>

        <Card title="Amplop Digital (opsional)">
          <Repeater
            name="gifts"
            addLabel="Tambah rekening / e-wallet"
            rows={d.gifts.map((g, i) => <GiftRow i={i} g={g} />)}
            template={<GiftRow i="__i__" g={{ type: "bank" }} />}
          />
          <Field label="Alamat kirim kado" name="gift_address" value={d.giftAddress} textarea rows={2} />
        </Card>

        <div class="sticky bottom-0 -mx-4 px-4 py-3 bg-stone-50/90 backdrop-blur border-t border-stone-200 flex justify-end gap-2">
          {isAdmin && <a href="/admin" class={btn}>Batal</a>}
          <button class={btnPrimary} type="submit">{mode === "new" ? "Buat Undangan" : "Simpan"}</button>
        </div>
      </form>

      {mode === "edit" && d.id && (
        <form method="post" action={`/admin/invitations/${d.id}/delete`} class="mt-10 text-right"
          onsubmit="return confirm('Hapus undangan ini beserta semua RSVP & ucapan? Tindakan ini tidak bisa dibatalkan.')">
          <button class="text-sm text-rose-600 hover:underline">Hapus undangan</button>
        </form>
      )}
    </AdminLayout>
  );
}

export function emptyInvitation(): InvitationData {
  const p = { name: "", nickname: "", parents: "", instagram: "", photo: "" };
  return {
    slug: "", theme: Object.keys(themes)[0]!, status: "draft", expiresAt: "", orderRef: "",
    groom: { ...p }, bride: { ...p }, coverPhoto: "", heroPhoto: "", break1Photo: "", break2Photo: "", quote: "", quoteSource: "", musicUrl: "",
    giftAddress: "", events: [], gallery: [], stories: [], gifts: [],
  };
}
