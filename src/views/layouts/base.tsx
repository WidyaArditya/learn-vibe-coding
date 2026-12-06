import { h, raw, type Child } from "../../jsx";

/** Layout for landing, admin and utility pages (Tailwind via CDN for v1). */
export function Base(props: { title: string; children?: Child; description?: string; bodyClass?: string; head?: Child }) {
  return (
    <html lang="id">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{props.title}</title>
        {props.description && <meta name="description" content={props.description} />}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Great+Vibes&display=swap"
        />
        <script src="https://cdn.tailwindcss.com/3.4.16"></script>
        <script dangerouslySetInnerHTML={{
          __html: `tailwind.config={theme:{extend:{fontFamily:{sans:['Inter','sans-serif'],serif:['"Playfair Display"','serif'],script:['"Great Vibes"','cursive']},colors:{brand:{50:'#fbf7ef',100:'#f4ead3',500:'#b8914f',600:'#9c7640',700:'#7d5d33',900:'#2b2216'}}}}}`,
        }} />
        {props.head}
      </head>
      <body class={props.bodyClass ?? "bg-stone-50 text-stone-800 font-sans antialiased"}>{props.children}</body>
    </html>
  );
}

export const icon = (path: string, cls = "w-4 h-4") =>
  raw(`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`);
