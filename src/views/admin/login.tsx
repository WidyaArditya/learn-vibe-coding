import { h } from "../../jsx";
import { Base } from "../layouts/base";
import { env } from "../../env";
import { inputCls } from "./layout";

export function LoginPage(props: { error?: string; email?: string }) {
  return (
    <Base title={`Login · ${env.BRAND_NAME}`} head={<meta name="robots" content="noindex" />}>
      <main class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-brand-50 to-white">
        <form method="post" action="/admin/login" class="w-full max-w-sm bg-white rounded-2xl border border-stone-200 shadow-sm p-8 space-y-4">
          <div class="text-center">
            <p class="font-script text-4xl text-brand-500">{env.BRAND_NAME}</p>
            <h1 class="text-sm text-stone-500 mt-1">Masuk ke panel admin</h1>
          </div>
          {props.error && <p class="text-sm rounded-lg bg-rose-50 text-rose-700 px-3 py-2">{props.error}</p>}
          <label class="block text-sm">Email
            <input class={`${inputCls} mt-1`} type="email" name="email" required value={props.email ?? ""} autofocus />
          </label>
          <label class="block text-sm">Password
            <input class={`${inputCls} mt-1`} type="password" name="password" required />
          </label>
          <button class="w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600">Masuk</button>
        </form>
      </main>
    </Base>
  );
}
