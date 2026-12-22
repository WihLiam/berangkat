// Preferensi disimpan di localStorage dan dicerminkan sebagai atribut <html>,
// supaya CSS bisa langsung memakainya tanpa kedipan saat halaman dibuka.
export const prefsScript = `(function(){var d=document.documentElement.dataset;try{
d.theme=localStorage.getItem("berangkat.theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
if(localStorage.getItem("berangkat.muted"))d.muted="1";
if(localStorage.getItem("berangkat.helped"))d.helped="1";
if(sessionStorage.getItem("berangkat.launched")||matchMedia("(prefers-reduced-motion: reduce)").matches)d.launched="1";
}catch(e){}})()`;

export function toggleFlag(name) {
  const root = document.documentElement;
  if (root.dataset[name]) {
    delete root.dataset[name];
    localStorage.removeItem(`berangkat.${name}`);
  } else {
    root.dataset[name] = "1";
    localStorage.setItem(`berangkat.${name}`, "1");
  }
}

export function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("berangkat.theme", root.dataset.theme);
}
