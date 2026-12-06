import { describe, expect, test } from "bun:test";
import { h, Fragment, raw } from "../jsx";
import { eventIso, formatDateLong, formatTimeRange, googleCalendarUrl, slugify } from "./format";

describe("jsx runtime", () => {
  test("escapes children and attributes by default", () => {
    const out = h("p", { title: '"><script>' }, "<b>hi</b>", 1).value;
    expect(out).toBe('<p title="&quot;&gt;&lt;script&gt;">&lt;b&gt;hi&lt;/b&gt;1</p>');
  });
  test("raw() and fragments pass through", () => {
    expect(h(Fragment, null, raw("<i>x</i>"), null, false).value).toBe("<i>x</i>");
  });
  test("void elements and boolean attrs", () => {
    expect(h("input", { required: true, disabled: false }).value).toBe("<input required>");
  });
});

describe("format", () => {
  test("Indonesian long date", () => {
    expect(formatDateLong("2026-02-14")).toBe("Sabtu, 14 Februari 2026");
  });
  test("time range with Selesai", () => {
    expect(formatTimeRange("08:00", "", "WIB")).toBe("08.00 – Selesai WIB");
  });
  test("event ISO respects WITA offset", () => {
    expect(new Date(eventIso("2027-03-20", "10:00", "WITA")).toISOString()).toBe("2027-03-20T02:00:00.000Z");
  });
  test("Google Calendar link uses UTC stamps", () => {
    const url = googleCalendarUrl(
      { title: "Akad", date: "2027-01-30", startTime: "08:00", endTime: "10:00", timezone: "WIB", venue: "Masjid", address: "" },
      "Budi & Ani",
    );
    expect(url).toContain("dates=20270130T010000Z%2F20270130T030000Z");
  });
  test("slugify", () => {
    expect(slugify("Budi & Ani Ç")).toBe("budi-ani-c");
  });
});
