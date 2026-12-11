document.documentElement.classList.add("js");
const $ = id => document.getElementById(id);
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

/* Aparición suave, barra de lectura y botón de subir */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll(".rv").forEach(el => io.observe(el));
const up = $("up");
addEventListener("scroll", () => {
  const h = document.documentElement, p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
  $("prog").style.width = (p * 100) + "%"; up.hidden = h.scrollTop < 500;
});
up.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

/* Si una imagen no carga, muestra un recuadro con su descripción */
document.querySelectorAll("figure img").forEach(img => img.addEventListener("error", () => {
  const d = document.createElement("div"); d.className = "ph"; d.textContent = "🖼️ " + img.alt; img.replaceWith(d);
}));

/* Juego: ¿en qué bote va? */
const ITEMS = [["🍌", "Cáscara de plátano", "org"], ["🍾", "Botella PET limpia y seca", "rec"], ["🚬", "Colilla de cigarro", "no"], ["📦", "Cartón seco", "rec"],
  ["🧻", "Papel sanitario usado", "no"], ["🥚", "Cascarón de huevo", "org"], ["🥫", "Lata de aluminio", "rec"], ["🍟", "Empaque metalizado de papas", "no"]];
const NOM = { org: "Orgánico", rec: "Reciclable", no: "No reciclable" };
let qi = 0, pts = 0;
function pregunta() {
  const q = $("q");
  if (qi >= ITEMS.length) {
    const m = pts >= 7 ? "¡Excelente! Eres experto en separar." : pts >= 5 ? "¡Muy bien! Repasa los que fallaste." : "Sigue practicando, ¡tú puedes!";
    q.innerHTML = `<div class="item"><span>🏆</span>${pts} de ${ITEMS.length} aciertos</div><p>${m}</p><button class="nx" id="re">Jugar de nuevo</button>`;
    $("re").onclick = () => { qi = 0; pts = 0; pregunta(); }; return;
  }
  const [e, n] = ITEMS[qi];
  q.innerHTML = `<p>Residuo ${qi + 1} de ${ITEMS.length}</p><div class="item"><span>${e}</span>${n}</div>
    <div class="opts">${Object.keys(NOM).map(k => `<button class="o-${k}" data-k="${k}">${NOM[k]}</button>`).join("")}</div>
    <div class="fb" role="status"></div>`;
  q.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
    const ok = b.dataset.k === ITEMS[qi][2]; if (ok) pts++;
    q.querySelectorAll(".opts button").forEach(x => x.disabled = true);
    const fb = q.querySelector(".fb");
    fb.className = "fb " + (ok ? "ok" : "mal");
    fb.textContent = ok ? "¡Correcto!" : "Va en: " + NOM[ITEMS[qi][2]];
    const nx = document.createElement("button"); nx.className = "nx"; nx.textContent = "Siguiente";
    nx.onclick = () => { qi++; pregunta(); }; q.appendChild(nx);
  });
}
pregunta();

/* Reto de 7 días */
const RETO = ["Llevé mi bolsa y mi termo reusables", "Separé orgánicos, reciclables y no reciclables", "Enjuagué y sequé mis envases reciclables",
  "Compré algo local o a granel", "Rechacé un plástico desechable", "Sacé mi basura solo en el horario del camión", "Invité a un vecino o familiar a sumarse"];
let hechos = []; try { hechos = JSON.parse(store.get("reto") || "[]"); } catch (e) {}
$("rl").innerHTML = RETO.map((t, i) => `<li><label><input type="checkbox" data-i="${i}" ${hechos.includes(i) ? "checked" : ""}> ${t}</label></li>`).join("");
function retoPinta() {
  const n = hechos.length;
  $("rb").style.width = (n / RETO.length * 100) + "%";
  $("rt").textContent = n === RETO.length ? "🎉 ¡Completaste el reto! Gracias por cuidar tu comunidad." : `Llevas ${n} de ${RETO.length} hábitos.`;
}
$("rl").addEventListener("change", e => {
  const i = +e.target.dataset.i; hechos = e.target.checked ? [...hechos, i] : hechos.filter(x => x !== i);
  store.set("reto", JSON.stringify(hechos)); retoPinta();
});
retoPinta();
