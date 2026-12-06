// Seeds one admin user and one demo invitation (/u/budi-ani). Safe to re-run.
import { eq } from "drizzle-orm";
import { db, pool, schema } from "./client";
import { demoInvitation, demoWishes } from "../lib/demo-data";
import { saveInvitation } from "../lib/invitations";

const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
const password = process.env.ADMIN_PASSWORD ?? "admin123";

const existingAdmin = await db.query.admins.findFirst({ where: eq(schema.admins.email, email) });
if (!existingAdmin) {
  await db.insert(schema.admins).values({ email, passwordHash: await Bun.password.hash(password) });
  console.log(`✓ admin created: ${email} / ${password}`);
} else {
  console.log(`• admin ${email} already exists`);
}

const demo = demoInvitation("elegant-gold");
const existingInv = await db.query.invitations.findFirst({ where: eq(schema.invitations.slug, demo.slug) });
if (!existingInv) {
  const id = await saveInvitation(null, demo);
  await db.insert(schema.wishes).values(
    demoWishes().map((w) => ({ invitationId: id, guestName: w.guestName, message: w.message })),
  );
  await db.insert(schema.rsvps).values([
    { invitationId: id, guestName: "Rina & Keluarga", attendance: "hadir", guestCount: 3 },
    { invitationId: id, guestName: "Pak Joko", attendance: "hadir", guestCount: 2 },
    { invitationId: id, guestName: "Dimas", attendance: "ragu", guestCount: 1 },
  ]);
  console.log(`✓ demo invitation created: /u/${demo.slug}`);
} else {
  console.log(`• demo invitation /u/${demo.slug} already exists`);
}

await pool.end();
