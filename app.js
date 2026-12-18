const ADRES = "ilanlar.json";
const ANAHTAR = "basvuracaklarim";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let basvuracaklarim = listeyiOku();

function listeyiOku() {
  try {
    const ham = JSON.parse(localStorage.getItem(ANAHTAR) || "[]");
    if (!Array.isArray(ham)) return [];
    return [...new Set(ham.map((x) => Number(x)).filter((n) => Number.isInteger(n)))];
  } catch {
    return [];
  }
}

function listeyiKaydet() {
  localStorage.setItem(ANAHTAR, JSON.stringify(basvuracaklarim));
}

function sayacGuncelle() {
  const sayac = $("#liste-sayisi");
  if (sayac) {
    sayac.textContent = `Başvuracaklarım: ${basvuracaklarim.length}`;
  }
}

function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

function kart(ilan) {
  const id = Number(ilan.id);
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent =
    `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "basvur";
  const listede = basvuracaklarim.includes(id);
  dugme.textContent = listede ? "Listemden çıkar" : "Listeme ekle";
  dugme.setAttribute("aria-pressed", String(listede));

  li.append(baslik, firma, bilgi, aciklama, dugme);
  return li;
}

function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  sayacGuncelle();
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}

function suz() {
  const alan = $("#filtre-alan")?.value ?? "tum";
  const tur = $("#filtre-tur")?.value ?? "tum";
  const aranan = ($("#arama")?.value ?? "").trim().toLocaleLowerCase("tr");

  const sonuc = ilanlar.filter((ilan) => {
    if (alan !== "tum" && ilan.alan !== alan) return false;
    if (tur !== "tum" && ilan.tur !== tur) return false;
    if (aranan) {
      const metin = `${ilan.pozisyon} ${ilan.firma} ${ilan.sehir} ${ilan.aciklama}`.toLocaleLowerCase("tr");
      if (!metin.includes(aranan)) return false;
    }
    return true;
  });

  ciz(sonuc);
}

$("#filtre-alan")?.addEventListener("change", suz);
$("#filtre-tur")?.addEventListener("change", suz);
$("#arama")?.addEventListener("input", suz);

function detayGoster(ilan) {
  const kutu = $("#detay");
  if (!kutu) return;

  kutu.replaceChildren();

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent =
    `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  kutu.append(baslik, firma, bilgi, aciklama);

  const ilgiAlani = document.querySelector("#ilgi-alani");
  if (ilgiAlani) {
    ilgiAlani.value = ilan.alan;
  }
}

$("#ilanlar")?.addEventListener("click", (event) => {
  const kartEleman = event.target.closest(".kart");
  if (!kartEleman) return;

  const id = Number(kartEleman.dataset.id);

  const dugme = event.target.closest(".basvur");
  if (dugme) {
    if (basvuracaklarim.includes(id)) {
      basvuracaklarim = basvuracaklarim.filter((item) => item !== id);
      dugme.textContent = "Listeme ekle";
      dugme.setAttribute("aria-pressed", "false");
    } else {
      basvuracaklarim.push(id);
      dugme.textContent = "Listemden çıkar";
      dugme.setAttribute("aria-pressed", "true");
    }
    listeyiKaydet();
    sayacGuncelle();
    return;
  }

  const secilen = ilanlar.find((item) => Number(item.id) === id);
  if (secilen) {
    detayGoster(secilen);
  }
});

async function baslat() {
  sayacGuncelle();
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    const yanit = await fetch(ADRES);
    if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
    ilanlar = await yanit.json();
    ciz(ilanlar);
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

baslat();