export const STARS = { rendah: 1, normal: 2, tinggi: 3 };

export const RANKS = [
  { name: "Kadet", at: 0 },
  { name: "Pilot", at: 10 },
  { name: "Kapten", at: 30 },
  { name: "Komandan", at: 70 },
  { name: "Legenda", at: 150 },
];

/** Keadaan awal sebelum riwayat dimuat. */
export const NEW_CREW = { stars: 0, rank: RANKS[0], next: RANKS[1], streak: 0, week: [], focusMinutes: 0 };

const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** Menghitung bintang, pangkat, streak, dan tujuh hari terakhir dari riwayat backend. */
export function summarize(log, now = new Date()) {
  const stars = log.completed.reduce((sum, todo) => sum + STARS[todo.priority], 0);
  const rankIndex = RANKS.findLastIndex((rank) => stars >= rank.at);

  const perDay = {};
  for (const { completed_at } of log.completed) {
    const key = dayKey(new Date(completed_at));
    perDay[key] = (perDay[key] ?? 0) + 1;
  }
  const daysAgo = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  const countOn = (n) => perDay[dayKey(daysAgo(n))] ?? 0;

  // Hari ini yang masih kosong belum memutus streak kemarin.
  let day = countOn(0) ? 0 : 1;
  let streak = 0;
  while (countOn(day)) {
    streak++;
    day++;
  }

  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => ({
    label: n === 0 ? "Hari ini" : daysAgo(n).toLocaleDateString("id-ID", { weekday: "short" }),
    count: countOn(n),
  }));

  return { stars, rank: RANKS[rankIndex], next: RANKS[rankIndex + 1], streak, week, focusMinutes: log.focus_minutes };
}
