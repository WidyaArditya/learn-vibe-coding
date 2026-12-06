import { h } from "../../jsx";
import { AdminLayout } from "./layout";
import { formatShortDate } from "../../lib/format";

interface RsvpRow { id: number; guestName: string; attendance: "hadir" | "tidak_hadir" | "ragu"; guestCount: number; createdAt: Date }
interface WishRow { id: number; guestName: string; message: string; createdAt: Date }

const LABEL = { hadir: "Hadir", tidak_hadir: "Tidak Hadir", ragu: "Ragu" } as const;

export function ResponsesPage(props: { id: number; couple: string; rsvps: RsvpRow[]; wishes: WishRow[]; flash?: string }) {
  const { rsvps, wishes } = props;
  const sum = (a: RsvpRow["attendance"]) => rsvps.filter((r) => r.attendance === a);
  const hadir = sum("hadir");
  const stats = [
    ["Hadir", `${hadir.length}`, `${hadir.reduce((s, r) => s + r.guestCount, 0)} orang`],
    ["Tidak Hadir", `${sum("tidak_hadir").length}`, ""],
    ["Ragu", `${sum("ragu").length}`, ""],
    ["Ucapan", `${wishes.length}`, ""],
  ];
  return (
    <AdminLayout title={`RSVP · ${props.couple}`} flash={props.flash}>
      <a href={`/admin/invitations/${props.id}`} class="text-sm text-stone-500 hover:text-brand-600">← {props.couple}</a>
      <h1 class="text-xl font-semibold mb-6">RSVP &amp; Ucapan</h1>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map(([l, v, s]) => (
          <div class="bg-white rounded-xl border border-stone-200 p-4">
            <p class="text-xs text-stone-500">{l}</p>
            <p class="text-2xl font-semibold">{v}</p>
            {s && <p class="text-xs text-stone-400">{s}</p>}
          </div>
        ))}
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <div class="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <h2 class="font-semibold px-4 py-3 border-b border-stone-100">Konfirmasi Kehadiran</h2>
          <table class="w-full text-sm">
            <tbody class="divide-y divide-stone-100">
              {rsvps.length === 0 && <tr><td class="px-4 py-6 text-center text-stone-400">Belum ada RSVP.</td></tr>}
              {rsvps.map((r) => (
                <tr>
                  <td class="px-4 py-2.5">{r.guestName}</td>
                  <td class="px-4 py-2.5">{LABEL[r.attendance]}</td>
                  <td class="px-4 py-2.5 text-stone-500">{r.guestCount} org</td>
                  <td class="px-4 py-2.5 text-stone-400 text-xs">{formatShortDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div class="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <h2 class="font-semibold px-4 py-3 border-b border-stone-100">Ucapan &amp; Doa</h2>
          <div class="divide-y divide-stone-100">
            {wishes.length === 0 && <p class="px-4 py-6 text-center text-sm text-stone-400">Belum ada ucapan.</p>}
            {wishes.map((w) => (
              <div class="px-4 py-3 flex gap-3">
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium">{w.guestName} <span class="text-xs text-stone-400 font-normal">· {formatShortDate(w.createdAt)}</span></p>
                  <p class="text-sm text-stone-600 whitespace-pre-line break-words">{w.message}</p>
                </div>
                <form method="post" action={`/admin/wishes/${w.id}/delete`} onsubmit="return confirm('Hapus ucapan ini?')">
                  <button class="text-xs text-rose-500 hover:underline">Hapus</button>
                </form>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
