import { h } from "../jsx";
import { Base } from "./layouts/base";

export function Unavailable(props: { title?: string; message?: string }) {
  return (
    <Base title={props.title ?? "Undangan tidak tersedia"}>
      <main class="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-brand-50 to-white">
        <div class="max-w-md text-center">
          <p class="font-script text-6xl text-brand-500">Mohon Maaf</p>
          <h1 class="mt-4 text-xl font-semibold">{props.title ?? "Undangan tidak tersedia"}</h1>
          <p class="mt-3 text-stone-500">
            {props.message ??
              "Undangan yang Anda cari belum dipublikasikan, sudah tidak aktif, atau alamatnya salah. Silakan hubungi pengirim undangan."}
          </p>
          <a href="/" class="inline-block mt-8 text-sm text-brand-600 hover:underline">← Kembali ke beranda</a>
        </div>
      </main>
    </Base>
  );
}
