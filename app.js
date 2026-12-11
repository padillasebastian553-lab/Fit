const $ = id => document.getElementById(id);
const r = (x, d = 0) => Number(x).toFixed(d);

/* ---------- Ejercicios (n: nombre, m: músculo, c: compuesto) ---------- */
const E = {
  sent: ["Sentadilla", "Cuádriceps", 1], prensa: ["Prensa de piernas", "Cuádriceps", 1],
  zanc: ["Zancadas", "Cuádriceps", 1], ext: ["Extensión de piernas", "Cuádriceps", 0],
  pmr: ["Peso muerto rumano", "Femoral y glúteo", 1], cf: ["Curl femoral", "Femoral y glúteo", 0],
  talon: ["Elevación de talones", "Pantorrilla", 0],
  banca: ["Press banca", "Pecho", 1], inc: ["Press inclinado con mancuernas", "Pecho", 1],
  remo: ["Remo con barra", "Espalda", 1], jalon: ["Dominadas o jalón al pecho", "Espalda", 1],
  remoM: ["Remo con mancuerna", "Espalda", 1],
  mil: ["Press militar", "Hombro", 1], lat: ["Elevaciones laterales", "Hombro", 0], face: ["Face pull", "Hombro", 0],
  curl: ["Curl de bíceps", "Bíceps", 0], mart: ["Curl martillo", "Bíceps", 0],
  tri: ["Extensión de tríceps", "Tríceps", 0], fond: ["Fondos o press cerrado", "Tríceps", 1],
  flex: ["Flexiones", "Pecho", 1], flexI: ["Flexiones con pies elevados", "Pecho", 1], pica: ["Flexiones en pica", "Hombro", 1],
  remoT: ["Remo con mochila o banda", "Espalda", 1], remoI: ["Remo invertido bajo una mesa", "Espalda", 1], remoU: ["Remo a una mano con mochila", "Espalda", 1],
  bulga: ["Sentadilla búlgara", "Cuádriceps", 1], puente: ["Puente de glúteo a una pierna", "Femoral y glúteo", 1], sIso: ["Sentadilla con pausa", "Cuádriceps", 0],
  curlB: ["Curl con mochila o banda", "Bíceps", 0], martB: ["Curl martillo con botellas", "Bíceps", 0],
  fondS: ["Fondos en silla", "Tríceps", 1], latB: ["Elevaciones laterales con botellas", "Hombro", 0]
};
const S = {
  FA: ["Cuerpo completo A", ["sent", "banca", "remo", "mil", "curl", "tri"]],
  FB: ["Cuerpo completo B", ["pmr", "jalon", "inc", "zanc", "lat", "cf"]],
  UP: ["Torso", ["banca", "remo", "mil", "jalon", "lat", "curl", "tri"]],
  LO: ["Pierna", ["sent", "pmr", "prensa", "cf", "ext", "talon"]],
  PU: ["Empuje", ["banca", "inc", "mil", "lat", "tri", "fond"]],
  PL: ["Tirón", ["jalon", "remo", "remoM", "face", "curl", "mart"]]
};
const SPLIT = {
  3: [["Lunes", "FA"], ["Miércoles", "FB"], ["Viernes", "FA"]],
  4: [["Lunes", "UP"], ["Martes", "LO"], ["Jueves", "UP"], ["Viernes", "LO"]],
  5: [["Lunes", "PU"], ["Martes", "PL"], ["Miércoles", "LO"], ["Jueves", "UP"], ["Viernes", "LO"]]
};
const CASA = { banca: "flex", inc: "flexI", mil: "pica", remo: "remoT", jalon: "remoI", remoM: "remoU", sent: "bulga", prensa: "sIso",
  pmr: "puente", cf: "puente", ext: "sIso", zanc: "zanc", curl: "curlB", mart: "martB", tri: "fondS", fond: "fondS", lat: "latB", face: "face", talon: "talon" };
const SETS = [[3, 2], [3, 3], [4, 3]];   // [compuesto, aislamiento] por nivel
const RIR = [3, 2, 1];

function plan() {
  const sexo = $("sexo").value, edad = +$("edad").value, peso = +$("peso").value, alt = +$("alt").value;
  const grasa = $("grasa").value ? +$("grasa").value : null;
  const af = +$("af").value, obj = $("obj").value, niv = +$("niv").value, dias = +$("dias").value;

  /* 1. GEB */
  let geb, formula;
  if (grasa) { geb = 370 + 21.6 * (peso * (1 - grasa / 100)); formula = "Katch-McArdle (usa tu masa magra)"; }
  else { geb = 10 * peso + 6.25 * alt - 5 * edad + (sexo === "h" ? 5 : -161); formula = "Mifflin-St Jeor"; }
  const eta = geb * 0.10, get = geb * af + eta;

  /* 2. Objetivo */
  const ajuste = obj === "perder" ? -0.20 : obj === "ganar" ? 0.12 : 0;
  let kcal = get * (1 + ajuste), piso = false;
  if (kcal < geb) { kcal = geb; piso = true; }

  /* 3. Macros */
  const imc = peso / Math.pow(alt / 100, 2);
  const pref = imc >= 30 ? 22 * Math.pow(alt / 100, 2) : peso;
  const gProt = obj === "perder" ? 2.2 : 1.8;
  const prot = gProt * pref;
  const gras = kcal * 0.25 / 9;
  const carb = Math.max((kcal - prot * 4 - gras * 9) / 4, 0);
  return { geb, eta, get, kcal, ajuste, formula, imc, pref, prot, gras, carb, af, obj, niv, dias, piso, peso, casa: $("lugar").value === "casa", agua: peso * 35 / 1000 };
}

function renderNutri(p) {
  const pc = p.prot * 4 / p.kcal * 100, fc = p.gras * 9 / p.kcal * 100, cc = 100 - pc - fc;
  const comidas = [["Desayuno", .25], ["Comida", .35], ["Cena", .25], ["Colación", .15]];
  const filas = comidas.map(([n, f]) => `<tr><td>${n}</td><td>${r(p.kcal * f)} kcal</td><td>${r(p.prot * f)} g</td><td>${r(p.carb * f)} g</td><td>${r(p.gras * f)} g</td></tr>`).join("");
  const txtObj = p.obj === "perder" ? "déficit del 20% del GET" : p.obj === "ganar" ? "superávit del 12% del GET" : "mismo nivel del GET";
  return `
  <div class="band nb"><h2>Tu plan de nutrición</h2><p>Objetivo: ${txtObj}.</p></div>
  <div class="card">
    <div class="stats">
      <div class="stat"><b>${r(p.geb)}</b><span>GEB en kcal (${p.formula})</span></div>
      <div class="stat"><b>${r(p.eta)}</b><span>ETA en kcal (10% del GEB)</span></div>
      <div class="stat"><b>${r(p.get)}</b><span>GET en kcal (GEB x ${p.af} + ETA)</span></div>
      <div class="stat" style="background:var(--n);color:#fff"><b>${r(p.kcal)}</b><span style="color:#fff">kcal objetivo al día</span></div>
    </div>
    ${p.piso ? `<p class="note low">El déficit calculado bajaba de tu GEB, así que se limitó a tu GEB para no restringir de más.</p>` : ""}
    <h3 style="margin:16px 0 4px">Macronutrientes diarios</h3>
    <div class="stats">
      <div class="stat"><b>${r(p.prot)} g</b><span>Proteína (${r(p.prot / p.pref, 1)} g/kg)</span></div>
      <div class="stat"><b>${r(p.carb)} g</b><span>Carbohidratos (${r(p.carb / p.pref, 1)} g/kg)</span></div>
      <div class="stat"><b>${r(p.gras)} g</b><span>Grasas (25% de las kcal)</span></div>
    </div>
    <div class="bar" role="img" aria-label="Distribución de macronutrientes">
      <i style="width:${pc}%;background:#0F766E"></i><i style="width:${cc}%;background:#E0A100"></i><i style="width:${fc}%;background:#B4531B"></i>
    </div>
    <div class="legend">Proteína ${r(pc)}% · Carbohidratos ${r(cc)}% · Grasas ${r(fc)}%</div>
    ${p.imc >= 30 ? `<p class="note">Con IMC de ${r(p.imc, 1)}, los g/kg se calcularon sobre un peso de referencia de ${r(p.pref, 1)} kg.</p>` : ""}
    ${p.carb / p.pref < 3 ? `<p class="note">Tus carbohidratos quedan por debajo de 3 g/kg. Con entrenamiento intenso podrías notar menos energía.</p>` : ""}
    <p class="note">Hidratación sugerida: ${r(p.agua, 1)} litros de agua al día. Tu IMC es ${r(p.imc, 1)}.</p>
    <h3 style="margin:16px 0 4px">Reparto sugerido en 4 comidas</h3>
    <div class="sc"><table class="ntab"><thead><tr><th>Comida</th><th>Energía</th><th>Proteína</th><th>Carbohidratos</th><th>Grasas</th></tr></thead><tbody>${filas}</tbody></table></div>
    ${renderEq(p)}
  </div>`;
}

function renderEq(p) {
  const cer = Math.max((p.carb - 16 - 45) / 15, 0), pro = Math.max((p.prot - cer * 2 - 8) / 7, 0), gr = Math.max((p.gras - pro) / 5, 0);
  const h = x => Math.round(x * 2) / 2;
  const rep = (t, f) => { let a = 0, c = 0; return f.map(x => { c += x; const q = Math.round(t * c * 2) / 2, d = q - a; a = q; return d; }); };
  const G = [
    ["cer", "🍞", "Cereales y leguminosas", h(cer), "1 tortilla de maíz, 1 rebanada de pan de caja, ½ taza de avena cocida, ½ taza de arroz o ½ taza de frijoles", [.3, .35, .2, .15], n => `${n} × tortilla de maíz`],
    ["pro", "🍗", "Proteína animal", h(pro), "1 huevo, 30 g de pollo o pescado, 30 g de carne magra o ¼ de taza de queso cottage", [.25, .4, .3, .05], n => `${n} × huevo, o ${n * 30} g de pollo o pescado`],
    ["fru", "🍎", "Frutas", 3, "1 manzana o mandarina chica, ½ plátano o 1 taza de papaya", [.34, .33, 0, .33], n => `${n} × fruta chica`],
    ["ver", "🥦", "Verduras", 4, "1 taza de verdura cruda (lechuga, jitomate, pepino) o ½ taza cocida", [.25, .5, .25, 0], n => `${n} × taza de verdura`],
    ["gra", "🥑", "Grasas saludables", h(gr), "1 cucharadita de aceite de oliva, ⅓ de aguacate o 6 almendras", [.3, .4, .3, 0], n => `${n} × cucharadita de aceite o ⅓ de aguacate`]
  ];
  const meals = ["Desayuno", "Comida", "Cena", "Colación"];
  const porc = G.map(g => rep(g[3], g[5]));
  const filas = meals.map((m, i) => {
    const li = G.map((g, j) => porc[j][i] > 0 ? `<li>${g[1]} <strong>${g[2]}</strong> (${porc[j][i]} ${porc[j][i] === 1 ? "porción" : "porciones"}): ${g[6](porc[j][i])}</li>` : "").join("");
    return `<tr><td><strong>${m}</strong></td><td><ul style="margin:0;padding-left:18px">${li}</ul></td></tr>`;
  }).join("");
  const vasos = Math.round(p.agua * 4);
  const cards = G.concat([["agua", "💧", "Agua", vasos, "1 vaso de 250 ml", 0, 0]]).map(g => `
    <div class="fc"><div class="ic">${g[1]}</div><strong>${g[2]}</strong>
      <div class="big">${g[3]} <small>${g[0] === "agua" ? "vasos al día" : "porciones al día"}</small></div>
      <p class="note">1 porción = ${g[4]}</p>
      <div class="cnt" data-g="${g[0]}" data-meta="${g[3]}"><button type="button" class="m" data-d="-1" aria-label="Quitar uno">−</button><span>Hoy: <b class="cv">0</b> de ${g[3]}</span><button type="button" class="m" data-d="1" aria-label="Agregar uno">+</button></div>
      <div class="bar"><i class="cb2" style="width:0;background:#0F766E"></i></div>
    </div>`).join("");
  return `<h3 style="margin:16px 0 4px">Qué comer cada día (en porciones)</h3>
    <p class="note">Una porción es una cantidad medida de alimento. Usa los botones − y + para llevar la cuenta de lo que comes hoy.</p>
    <div class="fg">${cards}</div>
    <h3 style="margin:16px 0 4px">Ejemplo de tu día, comida por comida</h3>
    <div class="sc"><table class="ntab"><thead><tr><th>Comida</th><th>Qué puedes comer</th></tr></thead><tbody>${filas}</tbody></table></div>
    <p class="note">Puedes cambiar un alimento por otro del mismo grupo (por ejemplo, una tortilla por ½ taza de arroz). Es una aproximación tipo SMAE. Un nutriólogo la ajusta a tus gustos, alergias y presupuesto.</p>`;
}

function renderTrain(p) {
  const ses = SPLIT[p.dias], [sc, sa] = SETS[p.niv], rir = RIR[p.niv];
  const vol = {};
  const dayHtml = ses.map(([dia, k]) => {
    const [nombre, l0] = S[k], lista = p.casa ? [...new Set(l0.map(i => CASA[i]))] : l0;
    const filas = lista.map(id => {
      const [n, m, c] = E[id], s = c ? sc : sa;
      vol[m] = (vol[m] || 0) + s;
      return `<tr><td>${n}<br><span class="note">${m}</span>${TIPS[id] ? `<br><span class="tip">💡 ${TIPS[id]}</span>` : ""}</td><td>${s}</td><td>${c ? (p.casa ? "8-15" : "6-10") : "10-15"}</td><td>RIR ${rir}</td><td>${c ? "2-3 min" : "60-90 s"}</td><td><input type="checkbox" class="ck" data-k="${dia}-${id}" aria-label="Ejercicio hecho"></td></tr>`;
    }).join("");
    return `<div class="day"><h3>${dia}: ${nombre}</h3><div class="sc"><table class="ttab"><thead><tr><th>Ejercicio</th><th>Series</th><th>Reps</th><th>Intensidad</th><th>Descanso</th><th>Hecho</th></tr></thead><tbody>${filas}</tbody></table></div></div>`;
  }).join("");

  const volFilas = Object.entries(vol).map(([m, s]) => {
    const ok = s >= 10 && s <= 20;
    return `<tr><td>${m}</td><td>${s}</td><td class="${ok ? "ok" : "low"}">${ok ? "Dentro del rango óptimo" : s < 10 ? "Por debajo de 10 (aceptable en grupos pequeños o de apoyo)" : "Por encima de 20"}</td></tr>`;
  }).join("");

  const sem = [["1-2", `RIR ${rir + 1}`, "Adaptación al volumen. Deja 1 repetición más de margen."],
               ["3-4", `RIR ${rir}`, "Sube el peso cuando completes todas las repeticiones del rango."],
               ["5", "RIR 4", "Semana de descarga: reduce las series un 40% para que ocurra la supercompensación."]]
    .map(a => `<tr><td>${a.join("</td><td>")}</td></tr>`).join("");

  return `
  <div class="band tb"><h2>Tu rutina de entrenamiento</h2><p>${p.casa ? "En casa usa una mochila con libros, botellas de agua o bandas elásticas para dar resistencia. " : ""}${p.dias} días por semana, sobrecarga progresiva y frecuencia 2 por grupo muscular siempre que el esquema lo permite.</p></div>
  <div class="card"><h3 style="margin-top:0;color:var(--t)">Calentamiento (5 minutos) y enfriamiento</h3>
    <p><strong>Antes:</strong> 1 minuto marchando en el lugar, 10 círculos de brazos hacia cada lado, 10 sentadillas sin peso, 10 puentes de glúteo y 8 flexiones inclinadas con las manos en una mesa. Después haz 1 o 2 series ligeras del primer ejercicio.</p>
    <p><strong>Después:</strong> 30 segundos de estiramiento por cada músculo trabajado, sin rebotar, con respiración lenta.</p></div>
  <div class="card"><strong id="progT"></strong><div class="bar"><i id="progB" style="width:0;background:#B4531B"></i></div><button type="button" id="rst">Reiniciar semana</button></div>
  ${dayHtml}
  <div class="card">
    <h3 style="margin-top:0;color:var(--t)">Series semanales por músculo</h3>
    <div class="sc"><table class="ttab"><thead><tr><th>Músculo</th><th>Series directas</th><th>Lectura</th></tr></thead><tbody>${volFilas}</tbody></table></div>
    <p class="note">Las series de ejercicios compuestos también trabajan músculos secundarios, por eso un número directo menor a 10 puede ser suficiente en brazos y pantorrillas.</p>
  </div>
  <div class="card">
    <h3 style="margin-top:0;color:var(--t)">Mesociclo de 5 semanas</h3>
    <div class="sc"><table class="ttab"><thead><tr><th>Semana</th><th>Intensidad</th><th>Qué hacer</th></tr></thead><tbody>${sem}</tbody></table></div>
    ${p.casa ? PROG_CASA : ""}<p class="note">Orden de cada sesión: primero los ejercicios compuestos y al final los de aislamiento. Calienta con 1-2 series ligeras del primer ejercicio. RIR 2 significa que terminas la serie con 2 repeticiones de reserva antes del fallo.</p>
  </div>`;
}

$("f").addEventListener("submit", e => {
  e.preventDefault();
  const p = plan();
  const aviso = $("parq").checked
    ? `<div class="warn"><strong>Consulta a tu médico antes de empezar.</strong> Marcaste una condición que el filtro PAR-Q considera una posible contraindicación. Usa este plan solo como referencia y valídalo con un profesional.</div>` : "";
  const out = $("out");
  out.innerHTML = aviso + renderNutri(p) + renderTrain(p);
  out.style.display = "block";
  initTrack(); initHoy();
  out.scrollIntoView({ behavior: "smooth" });
});

$("rb").addEventListener("click", () => {
  const w = +$("rw").value, n = +$("rr").value;
  if (!w || !n || n < 1 || n > 10) { $("rout").innerHTML = "<p class='low'>Ingresa un peso y entre 1 y 10 repeticiones.</p>"; return; }
  const ep = w * (1 + n / 30), br = w * 36 / (37 - n), rm = (ep + br) / 2;
  const fila = [95, 90, 85, 80, 75, 70, 65].map(x => `<tr><td>${x}%</td><td>${r(rm * x / 100, 1)} kg</td></tr>`).join("");
  $("rout").innerHTML = `<p><strong>1RM estimado: ${r(rm, 1)} kg</strong> <span class="note">(Epley ${r(ep, 1)} kg, Brzycki ${r(br, 1)} kg)</span></p>
    <div class="sc"><table class="ttab"><thead><tr><th>% del 1RM</th><th>Peso</th></tr></thead><tbody>${fila}</tbody></table></div>`;
});

/* ---------- Guardado local, tema, impresión y registro de peso ---------- */
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const IDS = ["sexo", "edad", "peso", "alt", "grasa", "af", "obj", "niv", "lugar", "dias"];
try { const g = JSON.parse(ls.get("datos") || "null"); if (g) IDS.forEach(i => { if (g[i] !== undefined) $(i).value = g[i]; }); } catch (e) {}
$("f").addEventListener("submit", () => { const g = {}; IDS.forEach(i => g[i] = $(i).value); ls.set("datos", JSON.stringify(g)); });

const T = document.documentElement;
T.dataset.tema = ls.get("tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
$("tema").onclick = () => { T.dataset.tema = T.dataset.tema === "dark" ? "light" : "dark"; ls.set("tema", T.dataset.tema); };
const planListo = () => {
  if ($("out").style.display === "block") return true;
  $("pmsg").textContent = "Primero presiona «Calcular mi plan» para generar tu plan.";
  return false;
};
$("imp").onclick = () => {
  if (!planListo()) return;
  try { window.print(); } catch (e) {}
  $("pmsg").textContent = "Si no se abrió la ventana de impresión, tu navegador la bloqueó. Usa «Descargar plan», abre el archivo y elige Imprimir (Ctrl+P, o Compartir > Imprimir en el celular) y luego «Guardar como PDF».";
};
$("dl").onclick = () => {
  if (!planListo()) return;
  const c = $("out").cloneNode(true);
  c.querySelectorAll(".cnt,.m,#rst").forEach(e => e.remove());
  const css = 'body{font:16px/1.5 Georgia,serif;max-width:900px;margin:0 auto;padding:16px;color:#12262C}h1,h2,h3,th,.stat b{font-family:Trebuchet MS,Arial,sans-serif}'
    + '.band{border-radius:12px;color:#fff;padding:14px 18px;margin:22px 0 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.band h2{margin:0}.band p{margin:4px 0 0}.nb{background:#0F766E}.tb{background:#B4531B}'
    + '.card,.day{border:1px solid #C6D3D6;border-radius:10px;padding:14px 18px;margin-bottom:14px;break-inside:avoid}.stats,.fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px}'
    + '.stat,.fc{background:#D5ECE8;border-radius:8px;padding:10px 12px}.stat b,.fc .big{display:block;font-size:1.4rem;font-weight:700}.fc .ic{font-size:1.8rem}'
    + 'table{border-collapse:collapse;width:100%;font-size:.9rem}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #C6D3D6;vertical-align:top}th{background:#F0F0F0}'
    + '.note,.tip,.legend{font-size:.85rem;color:#4A6068}.bar{display:flex;height:18px;border-radius:5px;overflow:hidden;background:#C6D3D6;margin:6px 0}.bar i{display:block}.warn{background:#FFF0C2;padding:10px 14px;border-radius:8px}';
  const html = '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi plan</title><style>' + css + '</style></head><body><h1>Mi plan de nutrición y entrenamiento</h1>' + c.innerHTML + '</body></html>';
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  a.download = "mi-plan.html";
  document.body.appendChild(a); a.click(); a.remove();
  $("pmsg").textContent = "Se descargó «mi-plan.html». Ábrelo y usa Imprimir > Guardar como PDF.";
};

let reg = []; try { reg = JSON.parse(ls.get("pesos") || "[]"); } catch (e) {}
function pintaReg() {
  const o = $("wout");
  if (!reg.length) { o.innerHTML = '<p class="note">Aún no hay registros.</p>'; return; }
  const W = reg.map(x => x.w), n = W.length, mn = Math.min(...W) - 1, mx = Math.max(...W) + 1;
  const pts = reg.map((x, i) => [n > 1 ? 20 + i * (560 / (n - 1)) : 300, 110 - (x.w - mn) / (mx - mn) * 90]);
  const dif = W[n - 1] - W[0];
  o.innerHTML = `<svg viewBox="0 0 600 130" role="img" aria-label="Evolución del peso" style="width:100%;height:auto"><polyline fill="none" stroke="#0F766E" stroke-width="3" points="${pts.map(q => q.join(",")).join(" ")}"/>${pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#B4531B"/>`).join("")}</svg>
    <p>Último: <strong>${W[n - 1]} kg</strong> (${reg[n - 1].d}). Cambio total: <strong>${dif > 0 ? "+" : ""}${dif.toFixed(1)} kg</strong> en ${n} registros.</p>`;
}
$("wbtn").onclick = () => { const w = +$("wpeso").value; if (!w) return; reg.push({ w, d: new Date().toLocaleDateString("es-MX") }); reg = reg.slice(-30); ls.set("pesos", JSON.stringify(reg)); pintaReg(); };
$("wclr").onclick = () => { reg = []; ls.set("pesos", "[]"); pintaReg(); };
pintaReg();

/* ---------- Seguimiento: rutina hecha y porciones de hoy ---------- */
const hoyKey = () => new Date().toISOString().slice(0, 10);
function initTrack() {
  let hechos = []; try { hechos = JSON.parse(ls.get("hechos") || "[]"); } catch (e) {}
  const cks = [...document.querySelectorAll(".ck")];
  const pinta = () => {
    const n = cks.filter(c => c.checked).length, t = cks.length;
    $("progT").textContent = `Progreso de la semana: ${n} de ${t} ejercicios (${r(t ? n / t * 100 : 0)}%)`;
    $("progB").style.width = (t ? n / t * 100 : 0) + "%";
  };
  cks.forEach(c => { c.checked = hechos.includes(c.dataset.k); c.onchange = () => { ls.set("hechos", JSON.stringify(cks.filter(x => x.checked).map(x => x.dataset.k))); pinta(); }; });
  $("rst").onclick = () => { cks.forEach(c => c.checked = false); ls.set("hechos", "[]"); pinta(); };
  pinta();
}
function initHoy() {
  let h = null; try { h = JSON.parse(ls.get("hoy") || "null"); } catch (e) {}
  if (!h || h.f !== hoyKey()) h = { f: hoyKey(), c: {} };
  const paint = box => {
    const g = box.dataset.g, meta = +box.dataset.meta, v = h.c[g] || 0;
    box.querySelector(".cv").textContent = v;
    const bar = box.nextElementSibling.firstElementChild;
    bar.style.width = Math.min(v / meta * 100, 100) + "%";
    bar.style.background = v > meta ? "#B4531B" : "#0F766E";
  };
  document.querySelectorAll(".cnt").forEach(box => {
    paint(box);
    box.querySelectorAll(".m").forEach(b => b.onclick = () => {
      const g = box.dataset.g; h.c[g] = Math.max((h.c[g] || 0) + +b.dataset.d, 0);
      ls.set("hoy", JSON.stringify(h)); paint(box);
    });
  });
}

/* ---------- Composición corporal (método Marina de EE. UU.) ---------- */
let bfCalc = null;
$("cb").onclick = () => {
  const h = +$("alt").value, w = +$("peso").value, cu = +$("cuello").value, ci = +$("cintura").value, ca = +$("cadera").value, H = $("sexo").value === "h", o = $("cout");
  if (!cu || !ci || (!H && !ca) || ci <= cu && H) { o.innerHTML = `<p class="low">Completa cuello y cintura${H ? "" : " y cadera"} en centímetros (la cintura debe ser mayor que el cuello).</p>`; return; }
  const L = Math.log10;
  const bf = H ? 495 / (1.0324 - 0.19077 * L(ci - cu) + 0.15456 * L(h)) - 450
             : 495 / (1.29579 - 0.35004 * L(ci + ca - cu) + 0.221 * L(h)) - 450;
  if (!(bf > 2 && bf < 65)) { o.innerHTML = '<p class="low">Las medidas dan un resultado fuera de rango. Revísalas.</p>'; return; }
  bfCalc = bf;
  const mg = w * bf / 100, imc = w / Math.pow(h / 100, 2), ice = ci / h;
  const cImc = imc < 18.5 ? "Bajo peso" : imc < 25 ? "Peso normal" : imc < 30 ? "Sobrepeso" : "Obesidad";
  const cIce = ice < 0.5 ? "Riesgo bajo" : ice < 0.6 ? "Riesgo aumentado" : "Riesgo alto";
  const pi = [18.5, 24.9].map(x => r(x * Math.pow(h / 100, 2), 1));
  const icc = ca ? `<div class="stat"><b>${r(ci / ca, 2)}</b><span>Índice cintura-cadera (${ci / ca > (H ? 0.90 : 0.85) ? "elevado" : "normal"})</span></div>` : "";
  o.innerHTML = `<div class="stats">
    <div class="stat"><b>${r(bf, 1)}%</b><span>Grasa corporal estimada</span></div>
    <div class="stat"><b>${r(mg, 1)} kg</b><span>Masa grasa</span></div>
    <div class="stat"><b>${r(w - mg, 1)} kg</b><span>Masa libre de grasa</span></div>
    <div class="stat"><b>${r(imc, 1)}</b><span>IMC: ${cImc}</span></div>
    <div class="stat"><b>${r(ice, 2)}</b><span>Índice cintura-estatura: ${cIce}</span></div>${icc}
    <div class="stat"><b>${pi[0]}-${pi[1]} kg</b><span>Rango de peso con IMC normal</span></div></div>
    <p class="note">Estimación con margen de error de 3 a 4 puntos. Una bioimpedancia o una antropometría ISAK con un nutriólogo es más precisa.</p>
    <button type="button" id="cuse">Usar este % de grasa en mi plan</button> <span id="cmsg" class="ok"></span>`;
  $("cuse").onclick = () => { $("grasa").value = r(bfCalc, 1); $("cmsg").textContent = "Listo. Ahora presiona Calcular mi plan."; };
};

/* ---------- Técnica y equipo casero por ejercicio ---------- */
const TIPS = {
  sent: "Pies al ancho de hombros, baja con la espalda recta hasta que los muslos queden paralelos al piso.",
  prensa: "Empuja con todo el pie sin despegar la espalda baja del respaldo.",
  zanc: "Da un paso largo, baja la rodilla trasera cerca del piso y empuja con el talón. En casa sostén botellas o una mochila.",
  ext: "Sube lento, aprieta el cuádriceps 1 segundo arriba y baja en 3 segundos.",
  pmr: "Rodillas casi estiradas, cadera hacia atrás y espalda recta. Debes sentir el estiramiento atrás del muslo.",
  cf: "Flexiona la rodilla sin levantar la cadera y baja lento.",
  talon: "Sube en puntas, pausa 1 segundo y baja hasta estirar bien. En casa usa el borde de un escalón.",
  banca: "Omóplatos juntos, baja la barra a la mitad del pecho y empuja sin despegar la espalda del banco.",
  inc: "Banco a 30 grados. Baja las mancuernas hasta sentir estiramiento en el pecho.",
  remo: "Torso inclinado y espalda recta. Jala la barra hacia el ombligo.",
  jalon: "Jala hacia el pecho llevando los codos hacia abajo, sin balancear el cuerpo.",
  remoM: "Apoya una mano en un banco y jala la mancuerna hacia la cadera.",
  mil: "Abdomen apretado. Empuja sobre la cabeza sin arquear la espalda baja.",
  lat: "Sube los brazos hasta la altura de los hombros con los codos ligeramente flexionados.",
  face: "Jala hacia la cara abriendo los codos y aprieta la espalda alta. En casa usa una banda o una toalla amarrada a una puerta cerrada con seguro.",
  curl: "Codos pegados al cuerpo. Sube sin balancearte y baja en 3 segundos.",
  mart: "Palmas mirándose entre sí. Sube sin mover los codos.",
  tri: "Codos fijos. Extiende por completo y vuelve despacio.",
  fond: "Baja con el torso recto hasta que los codos formen 90 grados y empuja.",
  flex: "Manos bajo los hombros y cuerpo en línea recta. Si es muy difícil, apoya las manos en una mesa o las rodillas en el piso.",
  flexI: "Pies sobre una silla o sillón firme. Baja el pecho hasta casi tocar el piso con el cuerpo recto.",
  pica: "Cadera arriba, en forma de V invertida. Baja la cabeza entre los brazos. Puedes apoyar los pies en una silla.",
  remoT: "Con una mochila con libros, inclínate con la espalda recta y jálala hacia el ombligo. También sirve una toalla amarrada a una puerta cerrada.",
  remoI: "Acuéstate bajo una mesa firme, agarra el borde y jala el pecho hacia arriba. Revisa que la mesa no se mueva.",
  remoU: "Apoya una mano en una silla y jala una mochila o un garrafón de 5 L hacia la cadera.",
  bulga: "Pie trasero sobre una silla o sillón. Baja con el torso recto y agrega una mochila con libros al pecho.",
  puente: "Acostado, un pie en el piso y el otro estirado. Sube la cadera apretando el glúteo. Una mochila sobre la cadera sube la carga.",
  sIso: "Baja en 3 segundos, pausa 2 segundos abajo y sube. Sostén una mochila o un garrafón contra el pecho.",
  curlB: "Usa una mochila por las asas o botellas de 2 L con agua. Codos pegados al cuerpo.",
  martB: "Una botella o garrafón de 5 L en cada mano, palmas mirándose, sin mover los codos.",
  fondS: "Manos en el borde de una silla firme contra la pared. Baja hasta 90 grados en los codos.",
  latB: "Botellas de 1 a 2 L en cada mano. Sube hasta la altura de los hombros."
};
const PROG_CASA = `<p class="note"><strong>Cómo subir la dificultad en casa:</strong> si terminas las series con más de 3 repeticiones de reserva, agrega libros a la mochila o usa botellas más llenas. Si ya no hay más peso, baja en 3 segundos, pausa 2 segundos abajo, o cambia a una sola pierna o un solo brazo.</p>`;

/* ---------- Temporizador de descanso y peso de la mochila ---------- */
let tI = null;
function beep() {
  try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); setTimeout(() => { o.stop(); a.close(); }, 400); } catch (e) {}
  if (navigator.vibrate) navigator.vibrate(300);
}
document.querySelectorAll(".tm").forEach(b => b.onclick = () => {
  clearInterval(tI); let s = +b.dataset.s;
  const show = () => { $("tmv").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  show();
  tI = setInterval(() => { s--; show(); if (s <= 0) { clearInterval(tI); $("tmv").textContent = "¡Listo!"; beep(); } }, 1000);
});
$("kb").onclick = () => {
  const a = +$("kcon").value, b = +$("ksin").value;
  $("kout").innerHTML = a > b && b > 0 ? `<p>Tu mochila pesa aproximadamente <strong>${r(a - b, 1)} kg</strong>.</p>` : '<p class="low">Escribe tu peso con la mochila y sin ella. El primero debe ser mayor.</p>';
};
