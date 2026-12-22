import Link from "next/link";
import Berang from "@/components/Berang";
import Starfield from "@/components/Starfield";

export const metadata = { title: "Kesasar" };

export default function NotFound() {
  return (
    <main className="relative grid min-h-svh place-content-center justify-items-center overflow-hidden bg-[#15143a] px-5 text-center text-white">
      <Starfield />
      <div className="tumble">
        <Berang pose="flail" eyes="dizzy" goggles="up" className="h-64" />
      </div>
      <h1 className="relative mt-10 font-display text-5xl sm:text-7xl">Kesasar di antariksa</h1>
      <p className="relative mt-3 text-lg text-white/75">Halaman ini tidak ada di peta.</p>
      <Link href="/tugas" className="btn relative mt-8 bg-jet text-navy">
        Pulang ke daftar tugas
      </Link>
    </main>
  );
}
