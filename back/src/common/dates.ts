const TZ = () => process.env.APP_TZ || 'Asia/Amman';

/** Current date (YYYY-MM-DD) and minutes-since-midnight in the company time zone. */
export function nowInTz(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ(), year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    year: Number(p.year),
    month: Number(p.month),
    minutes: Number(p.hour) * 60 + Number(p.minute),
  };
}

const toUtc = (d: string) => new Date(`${d}T00:00:00Z`);
const fmt = (d: Date) => d.toISOString().slice(0, 10);

/** Jordan work week: Sunday–Thursday (Friday and Saturday are weekend). */
export function isWorkDay(d: string): boolean {
  const dow = toUtc(d).getUTCDay();
  return dow !== 5 && dow !== 6;
}

export function countWorkDays(start: string, end: string): number {
  let n = 0;
  for (let d = toUtc(start); d <= toUtc(end); d.setUTCDate(d.getUTCDate() + 1)) {
    if (isWorkDay(fmt(d))) n++;
  }
  return n;
}

export function monthRange(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${String(last).padStart(2, '0')}`;
  return { start, end };
}

export const maxDate = (a: string, b: string) => (a > b ? a : b);
export const minDate = (a: string, b: string) => (a < b ? a : b);
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
