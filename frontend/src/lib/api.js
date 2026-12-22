const CREW_KEY = "berangkat.crew";

/** UUID acak per browser. Backend memakainya untuk memisahkan daftar tiap pengunjung. */
function crewId() {
  let id = localStorage.getItem(CREW_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CREW_KEY, id);
  }
  return id;
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Crew-Id": crewId(),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Tidak ada koneksi. Periksa internetmu, lalu coba lagi.");
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  if (response.status === 422) throw new Error(data?.message ?? "Isian belum benar.");
  if (response.status === 404) throw new Error("Tugas ini sudah tidak ada. Muat ulang halaman.");
  if (response.status === 429) throw new Error("Terlalu cepat. Tunggu sebentar, lalu coba lagi.");
  throw new Error("Server sedang tidak bisa dihubungi. Coba lagi sebentar lagi.");
}

export const api = {
  list: () => request("GET", "/todos"),
  create: (todo) => request("POST", "/todos", todo),
  update: (id, changes) => request("PATCH", `/todos/${id}`, changes),
  remove: (id) => request("DELETE", `/todos/${id}`),
  focus: (id, minutes) => request("POST", `/todos/${id}/focus`, { minutes }),
  log: () => request("GET", "/log"),
  restore: (id) => request("POST", `/todos/${id}/restore`),
};
