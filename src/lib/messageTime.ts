const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** System UI numerals, as on an iPhone set to Arabic. Never used on message text. */
export function arabicDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/** Format JSON HH:MM times; preserve existing labels and already-formatted times. */
export function formatMessageTime(value: string): string {
  const match = /^(.*?)(\d{2}):(\d{2})$/.exec(value);
  if (!match) return arabicDigits(value);
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (hour > 23 || minute > 59) return value;
  return arabicDigits(`${match[1] ?? ""}${hour % 12 || 12}:${match[3]} ${hour < 12 ? "ص" : "م"}`);
}

export function currentRiyadhMessageTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

const isoDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Riyadh" });
/** Today in Riyadh as YYYY-MM-DD. */
export const riyadhToday = (now = new Date()) => isoDay.format(now);
const dayMonth = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
});
/** «4 يناير» for 2027-01-04. */
export const storyDate = (iso: string) => dayMonth.format(new Date(`${iso}T00:00:00Z`));
/** How a chat names a day that really happened on this phone: today, yesterday, or the date. */
export function visitDayLabel(iso: string, now = new Date()) {
  const today = riyadhToday(now);
  if (!iso || iso === today) return "اليوم";
  const yesterday = riyadhToday(new Date(Date.parse(`${today}T12:00:00+03:00`) - 86400000));
  return iso === yesterday ? "أمس" : storyDate(iso);
}
/** Today's calls show the time, older ones the day. */
export function callWhen(day: string, time: string) {
  const label = visitDayLabel(day);
  return label === "اليوم" ? formatMessageTime(time) : arabicDigits(label);
}
