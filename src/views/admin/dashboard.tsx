import { h } from "../../jsx";
import { AdminLayout, StatusBadge, btn, inputCls } from "./layout";
import { formatShortDate } from "../../lib/format";
import { themes } from "../themes";
import type { InvitationState } from "../../lib/invitations";

export interface DashboardRow {
  id: number;
  slug: string;
  theme: string;
  groomNickname: string;
  brideNickname: string;
  orderRef: string;
  state: InvitationState;
  expiresAt: Date | null;
  createdAt: Date;
  rsvpCount: number;
  wishCount: number;
}

export function Dashboard(props: { rows: DashboardRow[]; q: string; flash?: string; stats: Record<InvitationState, number> }) {
  const { rows, q, stats } = props;
  return (
    <AdminLayout title="Dashboard" flash={props.flash}>
      <div class="grid grid-cols-3 gap-4 mb-6">
        {([["active", "Aktif"], ["draft", "Draft"], ["expired", "Kedaluwarsa"]] as const).map(([k, l]) => (
          <div class="bg-white rounded-xl border border-stone-200 p-4">
            <p class="text-xs text-stone-500">{l}</p>
            <p class="text-2xl font-semibold">{stats[k]}</p>
          </div>
        ))}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 class="text-xl font-semibold">Undangan</h1>
        <form method="get" action="/admin" class="flex gap-2">
          <input class={inputCls} type="search" name="q" value={q} placeholder="Cari nama / slug / no. order" />
          <button class={btn}>Cari</button>
        </form>
      </div>

      <div class="bg-white rounded-xl border border-stone-200 overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-stone-50 text-stone-500 text-left">
            <tr>
              <th class="px-4 py-3 font-medium">Pasangan</th>
              <th class="px-4 py-3 font-medium">Tema</th>
              <th class="px-4 py-3 font-medium">Status</th>
              <th class="px-4 py-3 font-medium">Aktif s/d</th>
              <th class="px-4 py-3 font-medium">RSVP / Ucapan</th>
              <th class="px-4 py-3 font-medium">Order</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100">
            {rows.length === 0 && (
              <tr><td colspan="7" class="px-4 py-10 text-center text-stone-400">
                Belum ada undangan. <a href="/admin/invitations/new" class="text-brand-600 underline">Buat sekarang</a>
              </td></tr>
            )}
            {rows.map((r) => (
              <tr class="hover:bg-stone-50">
                <td class="px-4 py-3">
                  <a href={`/admin/invitations/${r.id}`} class="font-medium hover:text-brand-600">{r.groomNickname} &amp; {r.brideNickname}</a>
                  <div class="text-xs text-stone-400">/u/{r.slug} · dibuat {formatShortDate(r.createdAt)}</div>
                </td>
                <td class="px-4 py-3">{themes[r.theme]?.config.name ?? r.theme}</td>
                <td class="px-4 py-3"><StatusBadge state={r.state} /></td>
                <td class="px-4 py-3">{r.expiresAt ? formatShortDate(r.expiresAt) : "∞"}</td>
                <td class="px-4 py-3">{r.rsvpCount} / {r.wishCount}</td>
                <td class="px-4 py-3 text-stone-500">{r.orderRef || "-"}</td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap justify-end gap-1.5">
                    <a class={btn} href={`/u/${r.slug}`} target="_blank">Lihat</a>
                    <a class={btn} href={`/admin/invitations/${r.id}`}>Edit</a>
                    <a class={btn} href={`/admin/invitations/${r.id}/guests`}>Tamu</a>
                    <a class={btn} href={`/admin/invitations/${r.id}/responses`}>RSVP</a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
