import { h, type Child } from "../../jsx";
import { Base } from "../layouts/base";
import { env } from "../../env";

export function AdminLayout(props: { title: string; children?: Child; flash?: string; customer?: boolean }) {
  return (
    <Base title={`${props.title} · Admin ${env.BRAND_NAME}`} head={<meta name="robots" content="noindex" />}>
      <header class="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <a href={props.customer ? "#" : "/admin"} class="font-serif text-lg font-semibold">
            {env.BRAND_NAME} <span class="text-xs font-sans text-stone-400 align-middle">{props.customer ? "Edit Undangan" : "Admin"}</span>
          </a>
          {!props.customer && (
            <nav class="flex items-center gap-2 text-sm">
              <a href="/admin" class="px-3 py-1.5 rounded-lg hover:bg-stone-100">Dashboard</a>
              <a href="/admin/invitations/new" class="px-3 py-1.5 rounded-lg bg-brand-500 text-white hover:bg-brand-600">+ Undangan</a>
              <form method="post" action="/admin/logout">
                <button class="px-3 py-1.5 rounded-lg hover:bg-stone-100 text-stone-500">Keluar</button>
              </form>
            </nav>
          )}
        </div>
      </header>
      <main class="max-w-6xl mx-auto px-4 py-8">
        {props.flash && (
          <div class="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 text-sm">{props.flash}</div>
        )}
        {props.children}
      </main>
      <div id="toast" class="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 bg-stone-900 text-white text-sm px-4 py-2 rounded-full opacity-0 pointer-events-none transition"></div>
      <script src="/static/js/admin.js" defer></script>
    </Base>
  );
}

export const btn = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-stone-300 bg-white hover:border-brand-500 hover:text-brand-600";
export const btnPrimary = "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm bg-brand-500 text-white hover:bg-brand-600";
export const inputCls = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500";

export function StatusBadge({ state }: { state: "draft" | "active" | "expired" }) {
  const map = {
    active: ["Aktif", "bg-emerald-50 text-emerald-700 border-emerald-200"],
    draft: ["Draft", "bg-stone-100 text-stone-600 border-stone-200"],
    expired: ["Kedaluwarsa", "bg-rose-50 text-rose-700 border-rose-200"],
  } as const;
  const [label, cls] = map[state];
  return <span class={`inline-block text-xs px-2 py-0.5 rounded-full border ${cls}`}>{label}</span>;
}
