/**
 * Tiny server-side JSX runtime that ESCAPES BY DEFAULT.
 *
 * Every string/number child and attribute value is HTML-escaped. The only ways
 * to output unescaped markup are `raw()` and `dangerouslySetInnerHTML`; use them
 * only for trusted, developer-written strings (SVG ornaments, inline scripts),
 * never for user content.
 *
 * Each .tsx file must `import { h, Fragment } from "../jsx"` (tsconfig uses the
 * classic `h` factory).
 */

export class Html {
  constructor(public readonly value: string) {}
  toString() {
    return this.value;
  }
}

export type Child = Html | string | number | boolean | null | undefined | Child[];

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "source", "track", "wbr",
]);

const ESC: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ESC[c]!);
}

/** Mark a trusted string as HTML. Never pass user input here. */
export function raw(s: string): Html {
  return new Html(s);
}

/** Serialise data for use inside an inline <script>. */
export function jsonScript(data: unknown): Html {
  return raw(JSON.stringify(data).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, ""));
}

function renderChild(c: Child): string {
  if (c == null || c === false || c === true) return "";
  if (Array.isArray(c)) return c.map(renderChild).join("");
  if (c instanceof Html) return c.value;
  return escapeHtml(String(c));
}

type Props = Record<string, any> | null;
type Component = (props: any) => Html;

export function h(tag: string | Component, props: Props, ...children: Child[]): Html {
  if (typeof tag === "function") {
    return tag({ ...(props ?? {}), children });
  }
  let attrs = "";
  let inner: string | undefined;
  for (const [key, val] of Object.entries(props ?? {})) {
    if (key === "children" || val == null || val === false) continue;
    if (key === "dangerouslySetInnerHTML") {
      inner = String(val.__html ?? "");
      continue;
    }
    const name = key === "className" ? "class" : key === "htmlFor" ? "for" : key;
    attrs += val === true ? ` ${name}` : ` ${name}="${escapeHtml(String(val))}"`;
  }
  if (VOID.has(tag)) return new Html(`<${tag}${attrs}>`);
  return new Html(`<${tag}${attrs}>${inner ?? renderChild(children)}</${tag}>`);
}

export function Fragment(props: { children?: Child }): Html {
  return new Html(renderChild(props.children));
}

/** Build an HTML Response from a rendered page. */
export function page(node: Html, status = 200): Response {
  return new Response("<!doctype html>" + node.value, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

declare global {
  namespace JSX {
    type Element = Html;
    interface IntrinsicElements {
      [el: string]: Record<string, any>;
    }
    interface ElementChildrenAttribute {
      children: {};
    }
  }
}
