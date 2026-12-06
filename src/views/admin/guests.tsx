import { h, jsonScript } from "../../jsx";
import { AdminLayout, btn, inputCls } from "./layout";
import type { InvitationData } from "../../lib/types";
import { formatDateLong } from "../../lib/format";

const DEFAULT_TEMPLATE = `Kepada Yth.
Bapak/Ibu/Saudara/i
*{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.

{tanggal}

Berikut link undangan kami untuk info lengkap acara:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.
Hormat kami,
*{mempelai}*`;

export function GuestsPage(props: { inv: InvitationData; baseUrl: string }) {
  const { inv } = props;
  const couple = `${inv.groom.nickname} & ${inv.bride.nickname}`;
  const cfg = {
    baseLink: `${props.baseUrl}/u/${inv.slug}`,
    couple,
    date: inv.events[0] ? formatDateLong(inv.events[0].date) : "",
  };
  return (
    <AdminLayout title={`Link Tamu · ${couple}`}>
      <a href={`/admin/invitations/${inv.id}`} class="text-sm text-stone-500 hover:text-brand-600">← {couple}</a>
      <h1 class="text-xl font-semibold mb-6">Generator Link Tamu</h1>
      <div class="grid gap-6 lg:grid-cols-2">
        <div class="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
          <label class="block text-sm">
            <span class="text-stone-600">Daftar nama tamu (satu nama per baris)</span>
            <textarea id="guest-names" rows={10} class={`${inputCls} mt-1`} placeholder={"Pak Joko\nBu Rina & Keluarga\nDimas"}></textarea>
          </label>
          <label class="block text-sm">
            <span class="text-stone-600">Template pesan</span>
            <textarea id="guest-template" rows={12} class={`${inputCls} mt-1 font-mono text-xs`}>{DEFAULT_TEMPLATE}</textarea>
            <span class="block text-xs text-stone-400 mt-1">Variabel: {"{nama} {link} {mempelai} {tanggal}"}</span>
          </label>
          <button type="button" id="guest-generate" class="px-4 py-2 rounded-lg bg-brand-500 text-white text-sm hover:bg-brand-600">Buat Link</button>
        </div>
        <div>
          <div class="flex items-center justify-between mb-3">
            <p class="text-sm text-stone-500"><span id="guest-count">0</span> tamu</p>
            <button type="button" id="guest-copy-all" class={btn}>Salin semua link</button>
          </div>
          <div id="guest-results" class="space-y-3"></div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: `window.__GUESTS__=${jsonScript(cfg).value};` }} />
    </AdminLayout>
  );
}
