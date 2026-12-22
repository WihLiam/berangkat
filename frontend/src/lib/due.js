const DAY = 86_400_000;

/** Tanggal lokal n hari dari sekarang dalam format yang dipakai API. */
export function isoInDays(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "2027-01-05" → { text: "Besok", late: false } dihitung dari tanggal lokal pengguna. */
export function describeDue(isoDate, now = new Date()) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const due = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((due - today) / DAY);

  if (days < 0) return { text: days === -1 ? "Lewat sehari" : `Lewat ${-days} hari`, late: true };
  if (days === 0) return { text: "Hari ini", late: false };
  if (days === 1) return { text: "Besok", late: false };
  if (days < 7) return { text: due.toLocaleDateString("id-ID", { weekday: "long" }), late: false };
  return { text: formatDate(due), late: false };
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
