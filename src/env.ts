// Central place for configuration. Bun loads `.env` automatically.
function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env var ${name} (see .env.example)`);
  return v;
}

export const env = {
  DATABASE_URL: required("DATABASE_URL"),
  JWT_SECRET: required("JWT_SECRET"),
  BASE_URL: required("BASE_URL", "http://localhost:3000").replace(/\/$/, ""),
  PORT: Number(process.env.PORT ?? 3000),
  BRAND_NAME: process.env.BRAND_NAME ?? "Undangan Kita",
  SELLER_WHATSAPP: process.env.SELLER_WHATSAPP ?? "6281234567890",
  isProd: process.env.NODE_ENV === "production",
};
