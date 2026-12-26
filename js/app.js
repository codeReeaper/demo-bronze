/* ============================================================
   B Fitness & Bronze — demo estática (GitHub + Netlify)

   Mesma interface e mesmas regras da demonstração aprovada:
   - Funcionamento: terça a sábado 9h–20h, domingo 10h–14h,
     segunda fechado. Horários de 30 em 30 minutos.
   - Bronze avulso: ter/qua/qui R$ 90, sex/sáb/dom R$ 100.
   - Plano mensal R$ 260: 3 sessões + banho de lua incluso,
     sessões agendadas só de terça a quinta.
   - Extras: banho de lua R$ 10, montagem de biquíni R$ 30,
     intensificador R$ 10, aluguel de toalha R$ 10.

   Nesta versão demo não há servidor: agendamentos, bloqueios e
   o checklist ficam salvos no navegador (localStorage). Na
   versão oficial, isso vira banco de dados de verdade.
   ============================================================ */
"use strict";

/* ---------- Constantes da loja ---------- */
const WHATS_NUMBER = "5521968666771";
const INSTAGRAM_URL = "https://www.instagram.com/bfitness.bronze/";
const STORAGE_KEY = "demo-bronze-v1";

const EXTRAS = [
  { id: "banho_lua", label: "Banho de lua", priceCents: 1000, icon: "moon" },
  { id: "montagem", label: "Montagem de biquíni", priceCents: 3000, icon: "scissors" },
  { id: "intensificador", label: "Intensificador", priceCents: 1000, icon: "flame" },
  { id: "toalha", label: "Aluguel de toalha", priceCents: 1000, icon: "layers" },
];

const STATUS_LABEL = {
  pendente: "Aguardando confirmação",
  confirmada: "Confirmada",
  concluida: "Concluída",
  faltou: "Faltou",
  cancelada: "Cancelada",
};

/* Ícones em SVG (traço fino, mesmo espírito dos ícones da demo) */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
  flame: '<path d="M12 22c4.4 0 7-2.8 7-6.5 0-3-2-5.5-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.8-5 8-1-.5-1.8-1.4-2.3-2.6C4.9 8.7 5 10.3 5 12c0 5 3 10 7 10z"/>',
  layers: '<path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4c-1.5 0-3-.4-4.2-1.1L3 20l1.3-5.1A8.4 8.4 0 1 1 21 11.5z"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  badge: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  shirt: '<path d="M20.4 3.6L16 2a4 4 0 0 1-8 0L3.6 3.6a2 2 0 0 0-1.4 2.3L3.7 12l3.3-1v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9l3.3 1 1.5-6.1a2 2 0 0 0-1.4-2.3z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1L12 2z"/>',
  trending: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
  click: '<path d="M9 9l10 3-4 1.5L13.5 18 9 9z"/><path d="M7.2 2.8L8 5M2.8 7.2L5 8M14 2.8L13.2 5"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
};
function icon(name, size) {
  const s = size || 18;
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

/* ---------- Datas e preços ---------- */
function todaySP() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}
function nowTimeSP() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(new Date());
}
function addDays(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function weekdayOf(date) {
  return new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 dom ... 6 sáb
}
const WEEKDAY_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const WEEKDAY_LONG = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function fmtDateLong(date) {
  const parts = date.split("-");
  return `${WEEKDAY_LONG[weekdayOf(date)]}, ${Number(parts[2])} de ${MONTHS[Number(parts[1]) - 1]}`;
}
function fmtBRL(cents) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency", currency: "BRL",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });
}
function fmtPhone(phone) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone;
}
function waLink(message) {
  return `https://wa.me/${WHATS_NUMBER}?text=${encodeURIComponent(message)}`;
}
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

/* Horário de funcionamento e grade de 30 em 30 minutos */
function hoursOf(date) {
  const wd = weekdayOf(date);
  if (wd === 1) return null; // segunda fechado
  if (wd === 0) return { open: 10, close: 14 }; // domingo
  return { open: 9, close: 20 }; // terça a sábado
}
function slotsOf(date) {
  const hours = hoursOf(date);
  if (!hours) return [];
  const slots = [];
  for (let mins = hours.open * 60; mins + 30 <= hours.close * 60; mins += 30) {
    slots.push(`${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`);
  }
  return slots;
}
function bronzePriceCents(date) {
  const wd = weekdayOf(date);
  return wd >= 2 && wd <= 4 ? 9000 : 10000; // ter–qui R$ 90; sex–dom R$ 100
}
function planoAllowed(date) {
  const wd = weekdayOf(date);
  return wd >= 2 && wd <= 4; // plano só terça a quinta
}
function priceFor(service, extras, date) {
  let total = service === "bronze" ? bronzePriceCents(date) : 0;
  for (const id of extras) {
    if (service === "plano" && id === "banho_lua") continue; // incluso no plano
    total += (EXTRAS.find((e) => e.id === id) || {}).priceCents || 0;
  }
  return total;
}
function extraLabel(id) {
  const extra = EXTRAS.find((e) => e.id === id);
  return extra ? extra.label : id;
}
function serviceLabel(booking) {
  return booking.service === "plano" ? "Sessão do plano mensal" : "Bronze expresso";
}

/* ---------- Estado salvo no navegador ---------- */
function seedState() {
  // Agendamentos fictícios de exemplo, iguais aos da demo aprovada,
  // para a dona já ver a agenda funcionando na apresentação.
  const today = todaySP();
  const openDays = [];
  for (let i = 0; openDays.length < 2 && i < 7; i++) {
    const d = addDays(today, i);
    if (hoursOf(d)) openDays.push(d);
  }
  const firstDay = openDays[0] || today;
  const secondDay = openDays[1] || addDays(today, 1);
  const seeds = [
    { clientName: "Camila R.", phone: "21987650001", service: "bronze", extras: ["banho_lua"], date: firstDay, time: "09:30", status: "concluida" },
    { clientName: "Juliana M.", phone: "21987650002", service: "bronze", extras: ["montagem", "intensificador"], date: firstDay, time: "11:00", status: "confirmada" },
    { clientName: "Fernanda S.", phone: "21987650003", service: "bronze", extras: [], date: firstDay, time: "14:30", status: "confirmada" },
    { clientName: "Beatriz L.", phone: "21987650004", service: "bronze", extras: ["toalha"], date: firstDay, time: "16:00", status: "pendente" },
    { clientName: "Larissa P.", phone: "21987650005", service: "bronze", extras: ["banho_lua", "intensificador"], date: secondDay, time: "10:00", status: "confirmada" },
    { clientName: "Aline T.", phone: "21987650006", service: "bronze", extras: [], date: secondDay, time: "15:30", status: "pendente" },
  ];
  if (planoAllowed(secondDay)) {
    seeds.push({ clientName: "Renata C.", phone: "21987650007", service: "plano", extras: ["banho_lua"], date: secondDay, time: "17:00", status: "confirmada" });
  }
  // Domingo fecha às 14h: remaneja horários da tarde para a manhã.
  for (const seed of seeds) {
    if (weekdayOf(seed.date) === 0 && seed.time >= "14:00") {
      seed.time = seed.time === "14:30" ? "10:30" : seed.time === "15:30" ? "11:30" : "12:30";
    }
  }
  const used = new Set();
  const bookings = seeds
    .filter((s) => {
      const key = `${s.date} ${s.time}`;
      if (used.has(key)) return false;
      used.add(key);
      return true;
    })
    .map((s, i) => ({ id: i + 1, ...s, priceCents: priceFor(s.service, s.extras, s.date) }));
  return {
    bookings,
    blocks: [{ date: firstDay, time: weekdayOf(firstDay) === 0 ? "13:00" : "12:30" }],
    checklist: [],
    nextId: bookings.length + 1,
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* navegador sem storage: segue com exemplos em memória */ }
  const state = seedState();
  saveState(state);
  return state;
}
function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* demo segue em memória */ }
}
let db = loadState();

/* Estado de cada horário do dia: livre, ocupado, bloqueado ou passado */
function slotStates(date) {
  const taken = new Set(
    db.bookings.filter((b) => b.date === date && b.status !== "cancelada").map((b) => b.time),
  );
  const blocked = new Set(db.blocks.filter((b) => b.date === date).map((b) => b.time));
  const isToday = date === todaySP();
  const now = nowTimeSP();
  return slotsOf(date).map((time) => ({
    time,
    state: blocked.has(time) ? "bloqueado"
      : taken.has(time) ? "ocupado"
      : isToday && time <= now ? "passado"
      : "livre",
  }));
}

/* ---------- Peças compartilhadas ---------- */
function dateChipsHtml(value, label) {
  const today = todaySP();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  return `<div class="dias" role="group" aria-label="${label}">` + days.map((date) => {
    const wd = weekdayOf(date);
    const closed = wd === 1;
    const selected = date === value;
    return `<button type="button" class="dia${selected ? " selecionado" : ""}" data-dia="${date}"
      ${closed ? "disabled" : ""} aria-pressed="${selected}"
      aria-label="${fmtDateLong(date)}${closed ? " (fechado)" : ""}">
      <span class="dia-semana">${date === today ? "hoje" : WEEKDAY_SHORT[wd]}</span>
      <span class="dia-numero">${Number(date.split("-")[2])}</span>
      ${closed ? '<span class="dia-fechado-txt">fechado</span>' : ""}
    </button>`;
  }).join("") + "</div>";
}
function sectionTitleHtml(script, title, sub) {
  return `<div class="titulo-secao">
    <p class="titulo-script">${script}</p>
    <h2>${title}</h2>
    ${sub ? `<p class="titulo-sub">${sub}</p>` : ""}
    <div class="titulo-linha"></div>
  </div>`;
}
function statusBadgeHtml(status) {
  return `<span class="status status-${status}">${STATUS_LABEL[status]}</span>`;
}

/* ============================================================
   Visão da cliente: vitrine + agendamento + consulta
   ============================================================ */
const cliente = {
  service: "bronze",
  extras: [],
  date: (() => { const t = todaySP(); return weekdayOf(t) === 1 ? addDays(t, 1) : t; })(),
  time: "",
  name: "",
  phone: "",
  error: "",
  success: null,
  lookupPhone: "",
  lookupSubmitted: "",
  lookupError: "",
};

function clienteHtml() {
  const bronzePrice = bronzePriceCents(cliente.date);
  const extrasTotal = cliente.extras.reduce((sum, id) => {
    if (cliente.service === "plano" && id === "banho_lua") return sum;
    return sum + ((EXTRAS.find((e) => e.id === id) || {}).priceCents || 0);
  }, 0);
  const total = (cliente.service === "bronze" ? bronzePrice : 0) + extrasTotal;
  const slots = slotStates(cliente.date);
  const open = hoursOf(cliente.date) !== null;

  const priceRows = [
    { icon: "sun", label: "Bronze — terça, quarta e quinta", price: 9000 },
    { icon: "sun", label: "Bronze — sexta, sábado e domingo", price: 10000 },
    { icon: "moon", label: "Banho de lua", price: 1000 },
    { icon: "scissors", label: "Montagem de biquíni (só a montagem)", price: 3000 },
    { icon: "flame", label: "Intensificador", price: 1000 },
    { icon: "layers", label: "Aluguel de toalha", price: 1000 },
  ];

  let bookingHtml;
  if (cliente.success) {
    const s = cliente.success;
    bookingHtml = `<div class="sucesso">
      <span class="sucesso-icone">${icon("badge", 30)}</span>
      <h3>Horário reservado, ${escapeHtml(s.clientName.split(" ")[0])}!</h3>
      <p>${serviceLabel(s)} · ${fmtDateLong(s.date)} às ${s.time}${s.extras.length ? ` · ${s.extras.map(extraLabel).join(", ")}` : ""}<br>
      ${s.service === "plano" ? "Sessão inclusa no plano mensal" : `Total no dia: ${fmtBRL(s.priceCents)}`}${s.service === "plano" && s.priceCents > 0 ? ` · extras no dia: ${fmtBRL(s.priceCents)}` : ""}</p>
      <p>Status: aguardando a confirmação da loja. Quer adiantar? Confirme pelo WhatsApp:</p>
      <div class="sucesso-acoes">
        <a class="btn btn-whats-solido" target="_blank" rel="noreferrer"
           href="${waLink(`Oi! Sou ${s.clientName} e acabei de agendar pelo site: ${serviceLabel(s).toLowerCase()} ${fmtDateLong(s.date)} às ${s.time}. Podem confirmar?`)}">
          ${icon("message", 18)} Confirmar no WhatsApp</a>
        <button type="button" class="btn btn-contorno" id="ver-painel-dona">Ver no painel da dona</button>
        <button type="button" class="btn btn-texto" id="outro-agendamento">Fazer outro agendamento</button>
      </div>
    </div>`;
  } else {
    bookingHtml = `<div class="cartao">
      <p class="passo-rotulo">1 · O que você vai fazer?</p>
      <div class="opcoes-servico">
        <button type="button" class="opcao${cliente.service === "bronze" ? " selecionada" : ""}" data-servico="bronze" aria-pressed="${cliente.service === "bronze"}">
          ${icon("sun", 22)}<strong>Bronze avulso</strong>
          <span>${fmtBRL(bronzePrice)} no dia escolhido · 10 a 15 min</span>
        </button>
        <button type="button" class="opcao${cliente.service === "plano" ? " selecionada" : ""}" data-servico="plano" aria-pressed="${cliente.service === "plano"}">
          ${icon("sparkles", 22)}<strong>Sessão do plano mensal</strong>
          <span>Inclusa no plano · banho de lua junto · ter a qui</span>
        </button>
      </div>

      <p class="passo-rotulo">2 · Quer algum extra?</p>
      <div class="opcoes-extras">
        ${EXTRAS.map((extra) => {
          const included = cliente.service === "plano" && extra.id === "banho_lua";
          const checked = included || cliente.extras.includes(extra.id);
          return `<label class="extra${checked ? " marcado" : ""}${included ? " incluso" : ""}">
            <input type="checkbox" data-extra="${extra.id}" ${checked ? "checked" : ""} ${included ? "disabled" : ""} aria-label="${extra.label}">
            ${icon(extra.icon, 18)}
            <span class="extra-rotulo">${extra.label}</span>
            <span class="extra-preco">${included ? "incluso" : `+ ${fmtBRL(extra.priceCents)}`}</span>
          </label>`;
        }).join("")}
      </div>

      <p class="passo-rotulo">3 · Qual dia?</p>
      ${dateChipsHtml(cliente.date, "Escolha o dia do agendamento")}
      <p class="dia-escolhido">${fmtDateLong(cliente.date)}${cliente.service === "plano" && !planoAllowed(cliente.date)
        ? ' <span class="aviso-amarelo">— plano mensal só agenda de terça a quinta.</span>' : ""}</p>

      <p class="passo-rotulo">4 · Qual horário?</p>
      ${!open
        ? '<p class="nota">Segunda-feira a loja não abre. Escolha outro dia.</p>'
        : `<div class="horarios">${slots.map((slot) => {
            const free = slot.state === "livre";
            const selected = cliente.time === slot.time;
            return `<button type="button" class="horario${selected ? " selecionado" : ""}" data-horario="${slot.time}"
              ${free ? "" : "disabled"} aria-pressed="${selected}"
              aria-label="Horário ${slot.time}${free ? "" : " indisponível"}">${slot.time}</button>`;
          }).join("")}</div>
          <p class="nota">Horários riscados já estão reservados ou indisponíveis.</p>`}

      <p class="passo-rotulo">5 · Seus dados</p>
      <div class="campos">
        <div class="campo">
          <label for="nome">Seu nome</label>
          <input id="nome" value="${escapeHtml(cliente.name)}" placeholder="Ex.: Maria Clara" autocomplete="name">
        </div>
        <div class="campo">
          <label for="whats">Seu WhatsApp (com DDD)</label>
          <input id="whats" value="${escapeHtml(cliente.phone)}" placeholder="21 98765-4321" inputmode="tel" autocomplete="tel">
        </div>
      </div>

      <div class="resumo">
        <span class="resumo-texto">${cliente.service === "plano" ? "Sessão inclusa no plano" : `Bronze ${fmtBRL(bronzePrice)}`}${extrasTotal > 0 ? ` + extras ${fmtBRL(extrasTotal)}` : ""}${cliente.time ? ` · ${fmtDateLong(cliente.date)} às ${cliente.time}` : ""}</span>
        <span class="resumo-total">${total === 0 ? "Incluso" : fmtBRL(total)}</span>
      </div>
      ${cliente.error ? `<p class="erro" role="alert">${escapeHtml(cliente.error)}</p>` : ""}
      <button type="button" class="btn btn-cobre btn-confirmar" id="confirmar-agendamento">
        ${icon("calendar", 19)} Confirmar agendamento
      </button>
      <p class="nota-centro">Pagamento só no dia, na loja: Pix, dinheiro, débito ou crédito.</p>
    </div>`;
  }

  // Consulta dos próprios agendamentos pelo WhatsApp
  let lookupHtml = "";
  if (cliente.lookupSubmitted) {
    const digits = cliente.lookupSubmitted.replace(/\D/g, "");
    const mine = db.bookings
      .filter((b) => b.phone.replace(/\D/g, "") === digits)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .slice(0, 20);
    lookupHtml = mine.length === 0
      ? `<p class="vazio">Nenhum agendamento encontrado para esse número. Confira o DDD ou faça um novo agendamento acima.</p>`
      : `<div class="lista-agendamentos">${mine.map((booking) => `
        <div class="agendamento${booking.status === "cancelada" ? " cancelada" : ""}">
          <div class="agendamento-info">
            <p class="agendamento-quando">${fmtDateLong(booking.date)} · ${booking.time}</p>
            <p class="agendamento-detalhe">${serviceLabel(booking)}${booking.extras.length ? ` · ${booking.extras.map(extraLabel).join(", ")}` : ""} · ${booking.priceCents === 0 ? "incluso no plano" : fmtBRL(booking.priceCents)}</p>
          </div>
          ${statusBadgeHtml(booking.status)}
          ${booking.status === "pendente" || booking.status === "confirmada"
            ? `<button type="button" class="btn-cancelar" data-cancelar="${booking.id}">${icon("ban", 15)} Cancelar</button>` : ""}
        </div>`).join("")}</div>`;
  }

  return `
  <section class="hero">
    <img class="hero-img" src="assets/hero.webp" alt="Ilustração de mulher ao sol em tons de cobre rosé sobre fundo preto, identidade da B Fitness &amp; Bronze">
    <div class="hero-veu"></div>
    <div class="hero-conteudo">
      <p class="hero-script">Seu bronze, do seu jeito!</p>
      <h1>Bronze expresso em apenas <span class="text-copper">20 minutos</span></h1>
      <p class="hero-texto">Moda fitness &amp; bronze em Jardim Gramacho. Escolha o dia e o horário, agende em menos de um minuto e chegue só para brilhar.</p>
      <div class="hero-selos">
        <span class="selo">${icon("sun", 15)} Sessão de 10 a 15 min</span>
        <span class="selo">${icon("pin", 15)} Rua Tocantins, 43</span>
        <span class="selo">${icon("clock", 15)} Ter a sáb, 9h às 20h</span>
      </div>
      <div class="hero-acoes">
        <button type="button" class="btn btn-cobre" id="ir-agendar">${icon("calendar", 19)} Agendar meu bronze</button>
        <a class="btn btn-whats" target="_blank" rel="noreferrer" href="${waLink("Oi! Vim pelo site e quero saber mais sobre o bronze.")}">${icon("message", 19)} WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="secao">
    ${sectionTitleHtml("Tabela de preços", "Bronzeamento expresso", "Valores da loja, sem surpresa: você já agenda sabendo quanto vai pagar no dia.")}
    <div class="tabela">
      ${priceRows.map((row) => `<div class="tabela-linha">${icon(row.icon, 20)}<span class="tabela-rotulo">${row.label}</span><span class="tabela-preco">${fmtBRL(row.price)}</span></div>`).join("")}
      <p class="tabela-rodape">10 a 15 minutos de bronze · Pix, dinheiro, débito e crédito</p>
    </div>
  </section>

  <section class="secao" style="padding-top:0">
    <div class="plano ring-copper">
      <img class="plano-bg" src="assets/plano-bg.webp" alt="">
      <div class="plano-veu"></div>
      <div class="plano-conteudo">
        <p class="plano-olho">Fitness &amp; Bronze</p>
        <h2>Plano <span class="font-script">Mensal</span></h2>
        <p class="plano-slogan">Mais cor, mais autoestima, todo mês</p>
        <div class="plano-grade">
          <div class="plano-item">${icon("sun", 20)}<strong>3 sessões de bronze</strong><span>de 10 a 15 minutos</span></div>
          <div class="plano-item">${icon("moon", 20)}<strong>Banho de lua incluso</strong><span>em todas as sessões</span></div>
        </div>
        <p class="plano-preco-rotulo">Tudo isso por apenas</p>
        <p class="plano-preco"><span class="text-copper">R$ 260</span><small>/mês</small></p>
        <p class="plano-nota">Pagamento facilitado: cartão de crédito em até 2x, Pix, débito ou dinheiro. Sessões do plano agendadas de terça a quinta-feira.</p>
        <button type="button" class="btn btn-cobre" id="agendar-plano">${icon("sparkles", 18)} Agendar sessão do plano</button>
      </div>
    </div>
  </section>

  <section class="secao" id="agendamento" style="padding-top:0; scroll-margin-top:7rem">
    ${sectionTitleHtml("Agende online", "Reserve seu horário", "Sem esperar resposta no WhatsApp: escolha, confirme e pronto. A loja recebe na hora.")}
    ${bookingHtml}
  </section>

  <section class="secao" style="padding-top:0">
    ${sectionTitleHtml("Já agendou?", "Consultar meu horário", "Digite o WhatsApp que você usou no agendamento para ver e, se precisar, cancelar.")}
    <form class="consulta-form" id="consulta-form">
      <input id="consulta-whats" aria-label="WhatsApp para consultar agendamentos" value="${escapeHtml(cliente.lookupPhone)}" placeholder="21 98765-4321" inputmode="tel">
      <button type="submit" class="btn btn-cobre" style="padding:0 1.25rem">${icon("search", 18)} Consultar</button>
    </form>
    ${cliente.lookupError ? `<p class="erro" role="alert">${escapeHtml(cliente.lookupError)}</p>` : ""}
    ${lookupHtml}
  </section>

  <section class="secao-larga" style="padding-top:0">
    <div class="moda">
      <img class="moda-img" src="assets/looks.webp" alt="Ilustração de look fitness feminino em cobre rosé com bolsa de academia e halteres">
      <div>
        <p class="moda-script">Moda fitness</p>
        <h2>Looks fitness a pronta entrega</h2>
        <p>Saiu do bronze, já garante o look do treino. Peças femininas selecionadas na loja, para experimentar na hora e levar no mesmo dia.</p>
        <ul>
          <li>${icon("check", 18)}<span>Pronta entrega na loja, sem esperar encomenda</span></li>
          <li>${icon("check", 18)}<span>Novidades toda semana no Instagram @bfitness.bronze</span></li>
          <li>${icon("check", 18)}<span>Chama no WhatsApp que a gente separa seu tamanho</span></li>
        </ul>
        <div class="moda-acoes">
          <a class="btn btn-whats-solido" target="_blank" rel="noreferrer" href="${waLink("Oi! Quero ver os looks fitness disponíveis.")}">${icon("shirt", 18)} Ver looks no WhatsApp</a>
          <a class="btn btn-contorno" target="_blank" rel="noreferrer" href="${INSTAGRAM_URL}">${icon("instagram", 18)} @bfitness.bronze</a>
        </div>
      </div>
    </div>
  </section>

  <section class="visite">
    <div class="visite-grade">
      <div>
        <h3>${icon("pin", 18)} Onde fica</h3>
        <p>Rua Tocantins, 43<br>Jardim Gramacho, Duque de Caxias</p>
      </div>
      <div>
        <h3>${icon("clock", 18)} Horários</h3>
        <p>Terça a sábado: 9h às 20h<br>Domingo: 10h às 14h<br>Segunda: fechado</p>
      </div>
      <div>
        <h3>${icon("card", 18)} Pagamentos</h3>
        <p class="pagamentos">
          <span class="pagamento">${icon("qr", 14)} Pix</span>
          <span class="pagamento">Dinheiro</span>
          <span class="pagamento">Débito</span>
          <span class="pagamento">Crédito em até 2x no plano</span>
        </p>
        <a class="visite-whats" target="_blank" rel="noreferrer" href="${waLink("Oi! Vim pelo site da B Fitness & Bronze.")}">${icon("message", 17)} (21) 96866-6771</a>
      </div>
    </div>
  </section>`;
}

function bindCliente(root) {
  const scrollToBooking = () => {
    const el = document.getElementById("agendamento");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const irAgendar = root.querySelector("#ir-agendar");
  if (irAgendar) irAgendar.addEventListener("click", scrollToBooking);
  const agendarPlano = root.querySelector("#agendar-plano");
  if (agendarPlano) agendarPlano.addEventListener("click", () => {
    cliente.service = "plano";
    cliente.success = null;
    render();
    scrollToBooking();
  });
  root.querySelectorAll("[data-servico]").forEach((btn) =>
    btn.addEventListener("click", () => { cliente.service = btn.dataset.servico; render(); }));
  root.querySelectorAll("[data-extra]").forEach((input) =>
    input.addEventListener("change", () => {
      const id = input.dataset.extra;
      cliente.extras = cliente.extras.includes(id)
        ? cliente.extras.filter((e) => e !== id)
        : [...cliente.extras, id];
      render();
    }));
  root.querySelectorAll("[data-dia]").forEach((btn) =>
    btn.addEventListener("click", () => { cliente.date = btn.dataset.dia; cliente.time = ""; render(); }));
  root.querySelectorAll("[data-horario]").forEach((btn) =>
    btn.addEventListener("click", () => { cliente.time = btn.dataset.horario; render(); }));

  const nome = root.querySelector("#nome");
  if (nome) nome.addEventListener("input", () => { cliente.name = nome.value; });
  const whats = root.querySelector("#whats");
  if (whats) whats.addEventListener("input", () => { cliente.phone = whats.value; });

  const confirmar = root.querySelector("#confirmar-agendamento");
  if (confirmar) confirmar.addEventListener("click", () => {
    if (cliente.service === "plano" && !planoAllowed(cliente.date)) {
      cliente.error = "O plano mensal só agenda de terça a quinta. Escolha outro dia.";
      render(); return;
    }
    if (!cliente.time) { cliente.error = "Escolha um horário livre para continuar."; render(); return; }
    if (cliente.name.trim().length < 2) { cliente.error = "Informe seu nome para reservar o horário."; render(); return; }
    if (cliente.phone.replace(/\D/g, "").length < 10) {
      cliente.error = "Informe seu WhatsApp com DDD (ex.: 21 98765-4321)."; render(); return;
    }
    // Confere se o horário continua livre antes de gravar
    const slot = slotStates(cliente.date).find((s) => s.time === cliente.time);
    if (!slot || slot.state !== "livre") {
      cliente.error = "Esse horário acabou de ser reservado. Escolha outro, por favor.";
      cliente.time = ""; render(); return;
    }
    const extras = cliente.service === "plano" && !cliente.extras.includes("banho_lua")
      ? [...cliente.extras, "banho_lua"] : [...cliente.extras];
    const booking = {
      id: db.nextId++,
      clientName: cliente.name.trim(),
      phone: cliente.phone.replace(/\D/g, ""),
      service: cliente.service,
      extras,
      date: cliente.date,
      time: cliente.time,
      priceCents: priceFor(cliente.service, extras, cliente.date),
      status: "pendente",
    };
    db.bookings.push(booking);
    saveState(db);
    cliente.success = booking;
    cliente.error = "";
    render();
    scrollToBooking();
  });

  const verPainel = root.querySelector("#ver-painel-dona");
  if (verPainel) verPainel.addEventListener("click", () => {
    dona.date = cliente.success.date;
    setTab("dona");
  });
  const outro = root.querySelector("#outro-agendamento");
  if (outro) outro.addEventListener("click", () => {
    cliente.success = null; cliente.time = ""; render(); scrollToBooking();
  });

  const form = root.querySelector("#consulta-form");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    cliente.lookupPhone = root.querySelector("#consulta-whats").value;
    if (cliente.lookupPhone.replace(/\D/g, "").length < 10) {
      cliente.lookupError = "Informe seu WhatsApp com DDD.";
      cliente.lookupSubmitted = "";
    } else {
      cliente.lookupError = "";
      cliente.lookupSubmitted = cliente.lookupPhone.trim();
    }
    render();
  });
  root.querySelectorAll("[data-cancelar]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const booking = db.bookings.find((b) => b.id === Number(btn.dataset.cancelar));
      if (booking) { booking.status = "cancelada"; saveState(db); }
      render();
    }));
}

/* ============================================================
   Painel da dona: agenda do dia, receita prevista, status,
   bloqueio de horários e reinício da demonstração
   ============================================================ */
const dona = {
  date: (() => { const t = todaySP(); return weekdayOf(t) === 1 ? addDays(t, 1) : t; })(),
  notice: "",
  confirmReset: false,
};

function donaHtml() {
  const open = hoursOf(dona.date) !== null;
  const bookings = db.bookings
    .filter((b) => b.date === dona.date)
    .sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id);
  const active = bookings.filter((b) => b.status !== "cancelada" && b.status !== "faltou");
  const revenue = active.reduce((sum, b) => sum + b.priceCents, 0);
  const pending = bookings.filter((b) => b.status === "pendente").length;
  const slots = slotStates(dona.date);

  let body;
  if (!open) {
    body = `<p class="vazio">Segunda-feira a loja não abre. Escolha outro dia para ver a agenda.</p>`;
  } else {
    body = `
    <div class="stats">
      <div class="stat"><p class="stat-numero">${active.length}</p><p class="stat-rotulo">agendamentos</p></div>
      <div class="stat"><p class="stat-numero">${fmtBRL(revenue)}</p><p class="stat-rotulo">receita prevista</p></div>
      <div class="stat"><p class="stat-numero amarelo">${pending}</p><p class="stat-rotulo">aguardando confirmação</p></div>
    </div>

    <h3 class="subtitulo">Clientes do dia</h3>
    ${bookings.length === 0
      ? `<p class="vazio" style="margin-top:0">Nenhum agendamento neste dia ainda. Quando uma cliente agendar pelo site, ela aparece aqui na hora.</p>`
      : `<div class="lista-agendamentos" style="margin-top:0">${bookings.map((booking) => `
        <div class="cliente-card${booking.status === "cancelada" ? " cancelada" : ""}">
          <div class="cliente-topo">
            <span class="cliente-hora">${booking.time}</span>
            <div class="cliente-info">
              <p class="cliente-nome">${escapeHtml(booking.clientName)}</p>
              <p class="cliente-detalhe">${serviceLabel(booking)}${booking.extras.length ? ` · ${booking.extras.map(extraLabel).join(", ")}` : ""} · ${booking.priceCents === 0 ? "incluso no plano" : fmtBRL(booking.priceCents)}</p>
              <a class="cliente-whats" target="_blank" rel="noreferrer"
                 href="https://wa.me/55${booking.phone}?text=${encodeURIComponent(`Oi, ${booking.clientName.split(" ")[0]}! Aqui é da B Fitness & Bronze, sobre seu bronze ${fmtDateLong(booking.date)} às ${booking.time}.`)}">
                ${icon("message", 15)} ${fmtPhone(booking.phone)}</a>
            </div>
            ${statusBadgeHtml(booking.status)}
          </div>
          ${booking.status !== "cancelada" && booking.status !== "concluida" ? `
          <div class="cliente-acoes">
            ${booking.status === "pendente" ? `<button type="button" class="acao acao-confirmar" data-status="${booking.id}:confirmada">${icon("check", 15)} Confirmar</button>` : ""}
            <button type="button" class="acao acao-concluir" data-status="${booking.id}:concluida">${icon("badge", 15)} Concluir</button>
            <button type="button" class="acao acao-faltou" data-status="${booking.id}:faltou">Faltou</button>
            <button type="button" class="acao acao-cancelar" data-status="${booking.id}:cancelada">${icon("ban", 15)} Cancelar</button>
          </div>` : ""}
        </div>`).join("")}</div>`}

    <h3 class="subtitulo" style="margin-bottom:.25rem">Bloquear horários</h3>
    <p class="subtitulo-nota">Toque em um horário livre para bloquear (almoço, compromisso, folga) e toque de novo para liberar. Horário bloqueado some da agenda da cliente.</p>
    <div class="horarios">
      ${slots.map((slot) => {
        const blocked = slot.state === "bloqueado";
        const taken = slot.state === "ocupado";
        const cls = blocked ? " bloqueado" : taken ? " ocupado" : slot.state === "passado" ? " passado" : "";
        return `<button type="button" class="horario${cls}" data-bloquear="${slot.time}" ${taken ? "disabled" : ""}
          aria-pressed="${blocked}" aria-label="${blocked ? "Liberar" : "Bloquear"} horário ${slot.time}">${slot.time}</button>`;
      }).join("")}
    </div>
    <p class="nota">Cobre = cliente agendada · vermelho riscado = bloqueado por você.</p>`;
  }

  return `<div class="secao secao-compacta">
    ${sectionTitleHtml("Painel da dona", "Agenda do dia", "É aqui que caem os agendamentos feitos no site. Confirme, conclua ou bloqueie horários sem precisar responder um por um no WhatsApp.")}
    ${dateChipsHtml(dona.date, "Escolha o dia da agenda")}
    <p class="dia-escolhido">${fmtDateLong(dona.date)}</p>
    ${dona.notice ? `<p class="aviso" role="status">${escapeHtml(dona.notice)}</p>` : ""}
    ${body}
    <div class="reiniciar">
      <p>Vai apresentar de novo? Reinicie a demonstração para voltar aos agendamentos de exemplo.</p>
      ${dona.confirmReset
        ? `<div class="reiniciar-acoes">
             <button type="button" class="btn btn-perigo" id="reiniciar-sim">${icon("rotate", 16)} Sim, reiniciar tudo</button>
             <button type="button" class="btn btn-neutro" id="reiniciar-nao">Deixa como está</button>
           </div>`
        : `<div class="reiniciar-acoes">
             <button type="button" class="btn btn-reiniciar" id="reiniciar">${icon("rotate", 16)} Reiniciar demonstração</button>
           </div>`}
    </div>
  </div>`;
}

function bindDona(root) {
  root.querySelectorAll("[data-dia]").forEach((btn) =>
    btn.addEventListener("click", () => { dona.date = btn.dataset.dia; dona.notice = ""; render(); }));
  root.querySelectorAll("[data-status]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const [id, status] = btn.dataset.status.split(":");
      const booking = db.bookings.find((b) => b.id === Number(id));
      if (booking) { booking.status = status; saveState(db); }
      dona.notice = "";
      render();
    }));
  root.querySelectorAll("[data-bloquear]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const time = btn.dataset.bloquear;
      const idx = db.blocks.findIndex((b) => b.date === dona.date && b.time === time);
      if (idx >= 0) db.blocks.splice(idx, 1);
      else db.blocks.push({ date: dona.date, time });
      saveState(db);
      dona.notice = "";
      render();
    }));
  const reiniciar = root.querySelector("#reiniciar");
  if (reiniciar) reiniciar.addEventListener("click", () => { dona.confirmReset = true; render(); });
  const reiniciarNao = root.querySelector("#reiniciar-nao");
  if (reiniciarNao) reiniciarNao.addEventListener("click", () => { dona.confirmReset = false; render(); });
  const reiniciarSim = root.querySelector("#reiniciar-sim");
  if (reiniciarSim) reiniciarSim.addEventListener("click", () => {
    db = seedState();
    saveState(db);
    dona.confirmReset = false;
    dona.notice = "Demonstração reiniciada com agendamentos de exemplo.";
    cliente.success = null;
    cliente.time = "";
    render();
  });
}

/* ============================================================
   Captação: Google + Instagram (checklist da apresentação)
   ============================================================ */
const GOOGLE_STEPS = [
  { id: "g-perfil", title: "Criar o Perfil da Empresa no Google", text: "É o cartão que aparece no mapa e na busca com endereço, horário, fotos e botão de ligar/WhatsApp. Categoria principal: “Serviço de bronzeamento” + “Loja de roupas femininas”. Sem isso, quem pesquisa “bronzeamento perto de mim” nem sabe que a loja existe." },
  { id: "g-dados", title: "Nome, endereço e telefone iguais em tudo", text: "“B Fitness & Bronze”, Rua Tocantins, 43, Jardim Gramacho e (21) 96866-6771 idênticos no Google, no site e no Instagram. O Google confia e sobe quem é consistente." },
  { id: "g-site", title: "Site com as palavras que a cliente pesquisa", text: "Título e textos com “bronzeamento expresso em Jardim Gramacho”, “bronze em Duque de Caxias”, preços e horários na página. É isso que faz o site aparecer quando alguém pesquisa “bronze” + bairro — igual a esta demo." },
  { id: "g-avaliacoes", title: "Pedir avaliação com QR Code no balcão", text: "Cliente saiu bronzeada e feliz: QR Code leva direto para avaliar no Google. Avaliação com foto e texto (“bronze perfeito, rapidinho”) é o que mais empurra a loja para o topo do mapa." },
  { id: "g-fotos", title: "Fotos reais toda semana no perfil", text: "Fachada, interior, antes/depois (com autorização) e looks novos. Perfil com foto recente passa confiança e recebe mais cliques que concorrente parado." },
  { id: "g-posts", title: "Postar oferta no Google toda semana", text: "“Bronze ter a qui R$ 90”, “Plano mensal R$ 260”: o Perfil da Empresa aceita posts com botão direto para o site de agendamento." },
];
const INSTA_STEPS = [
  { id: "i-nome", title: "Nome pesquisável no perfil", text: "Trocar o nome para “B Fitness & Bronze | Bronzeamento Jardim Gramacho”. Quem pesquisa “bronze” ou “Gramacho” no Instagram passa a encontrar a loja — hoje o nome não diz onde fica." },
  { id: "i-bio", title: "Bio direta, com endereço e horário", text: "Em 3 linhas: o que faz, onde fica e como agenda. A sugestão pronta está logo abaixo, é só copiar." },
  { id: "i-link", title: "Link da bio = site de agendamento", text: "Hoje o link cai direto no WhatsApp e a cliente precisa esperar resposta para saber horário e preço. Com o site, ela vê a tabela, escolhe o horário livre e agenda sozinha — o WhatsApp vira só confirmação." },
  { id: "i-destaques", title: "Destaques que vendem", text: "Manter Valores, Informações e Elas usam, e somar: “Agende aqui” (passo a passo), “Antes/Depois” e “Looks”. Capa dos destaques na identidade preto + cobre, igual à logo." },
  { id: "i-fixado", title: "Post fixado de boas-vindas", text: "Primeiro post do feed explicando: bronze em 20 min, preços, plano mensal e “agende pelo link da bio”. Quem chega pelo Google entende tudo em 10 segundos." },
  { id: "i-conteudo", title: "Reels curtos de resultado", text: "Antes/depois em 7 segundos, bastidor da sessão, look novo chegando. Marcar a localização “Jardim Gramacho” e usar hashtags locais: #bronzeamento #jardimgramacho #duquedecaxias #bronzeexpresso." },
];
const BIO_SUGERIDA = [
  "Bronze expresso em 20 min ✨",
  "Moda fitness a pronta entrega",
  "📍 Rua Tocantins, 43 · Jardim Gramacho",
  "🕘 Ter a sáb 9h–20h · Dom 10h–14h",
  "👇 Agende seu horário",
].join("\n");

const captacao = { copied: false, notice: "" };

function stepsHtml(steps) {
  return `<div class="passos">${steps.map((step) => {
    const checked = db.checklist.includes(step.id);
    return `<label class="passo${checked ? " feito" : ""}">
      <input type="checkbox" data-passo="${step.id}" ${checked ? "checked" : ""} aria-label="${escapeHtml(step.title)}">
      <span>
        <span class="passo-titulo">${step.title}</span>
        <span class="passo-texto">${step.text}</span>
      </span>
    </label>`;
  }).join("")}</div>`;
}

function captacaoHtml() {
  const totalSteps = GOOGLE_STEPS.length + INSTA_STEPS.length;
  const doneCount = db.checklist.filter(
    (id) => GOOGLE_STEPS.some((s) => s.id === id) || INSTA_STEPS.some((s) => s.id === id),
  ).length;
  const stars = Array.from({ length: 5 }).map(() =>
    `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS.star}</svg>`).join("");

  return `<div class="secao secao-compacta captacao">
    ${sectionTitleHtml("Captação de clientes", "Google + Instagram", "Como a cliente encontra a loja pesquisando “bronzeamento” e como o perfil vira uma máquina de agendamento. Marque os itens conforme forem feitos.")}

    <div class="progresso">
      <div class="progresso-topo"><strong>Plano de captação</strong><span>${doneCount} de ${totalSteps} feitos</span></div>
      <div class="progresso-barra"><div class="progresso-preenchimento" style="width:${totalSteps ? (doneCount / totalSteps) * 100 : 0}%"></div></div>
      ${captacao.notice ? `<p class="erro" role="alert">${escapeHtml(captacao.notice)}</p>` : ""}
    </div>

    <h3>${icon("search", 20)} O que a cliente vê no Google</h3>
    <p class="captacao-texto">Ela pesquisa <strong>“bronzeamento Jardim Gramacho”</strong> ou “bronze perto de mim”. Com o Perfil da Empresa criado e o site no ar, a loja aparece assim — no mapa e no resultado, com horário, avaliação e botão para agendar:</p>
    <div class="mock-google">
      <div class="mock-busca">${icon("search", 16)} bronzeamento jardim gramacho</div>
      <div class="mock-resultado">
        <p class="mock-url">bfitnessbronze.com.br</p>
        <p class="mock-titulo">B Fitness &amp; Bronze — Bronzeamento Expresso em Jardim Gramacho</p>
        <p class="mock-nota"><span class="nota-numero">4,9</span><span class="estrelas" aria-hidden="true">${stars}</span><span>(avaliações de clientes) · Loja de bronzeamento</span></p>
        <p class="mock-desc">Bronze em apenas 20 minutos na Rua Tocantins, 43. Terça a quinta R$ 90, plano mensal R$ 260. Agende online e escolha seu horário.</p>
        <div class="mock-botoes">
          <span class="mock-botao destaque">Agendar</span>
          <span class="mock-botao">Como chegar</span>
          <span class="mock-botao">Ligar</span>
          <span class="mock-botao">WhatsApp</span>
        </div>
      </div>
      <p class="mock-nota-rodape">Ilustração de como o resultado ficaria. Ninguém garante o 1º lugar no Google — quem sobe é quem junta perfil completo, avaliações, site rápido e constância. É exatamente esse conjunto aqui embaixo.</p>
    </div>

    <h3 class="espacado">${icon("trending", 20)} Passo a passo do Google</h3>
    ${stepsHtml(GOOGLE_STEPS)}

    <h3 class="espacado">${icon("instagram", 20)} Up no Instagram @bfitness.bronze</h3>
    <p class="captacao-texto">O perfil já tem identidade bonita e prova social (1.216 seguidores). O que falta é ser <strong>encontrável</strong> e transformar visita em agendamento sem depender de resposta no direct.</p>
    ${stepsHtml(INSTA_STEPS)}

    <div class="bio-cartao">
      <h4>${icon("camera", 18)} Bio sugerida (pronta para colar)</h4>
      <pre class="bio-texto">${escapeHtml(BIO_SUGERIDA)}</pre>
      <button type="button" class="btn btn-cobre" id="copiar-bio">${icon(captacao.copied ? "check" : "hash", 17)} ${captacao.copied ? "Bio copiada!" : "Copiar bio"}</button>
      <p class="bio-nota">E o link da bio passa a ser o site de agendamento — não mais o WhatsApp direto.</p>
    </div>

    <h3 class="espacado">${icon("click", 20)} Como tudo se conecta</h3>
    <div class="funil">
      ${[
        { icon: "search", title: "Ela pesquisa", text: "“bronzeamento perto de mim” no Google ou cai no Instagram" },
        { icon: "click", title: "Ela entra no site", text: "vê preço, plano mensal e horários livres na hora" },
        { icon: "calendar", title: "Ela agenda sozinha", text: "escolhe dia e horário e confirma em 1 minuto" },
        { icon: "star", title: "Ela avalia", text: "sai bronzeada, avalia no Google e traz a próxima cliente" },
      ].map((step, i) => `<div class="funil-passo">
        <span class="funil-topo">${icon(step.icon, 19)}<span class="funil-numero">${i + 1}</span></span>
        <strong>${step.title}</strong>
        <p>${step.text}</p>
      </div>`).join("")}
    </div>
    <p class="resumo-jogada">Resumo da jogada: <strong>Google e Instagram trazem a cliente, o site agenda, o painel da dona organiza</strong> e o WhatsApp só confirma. Hoje tudo depende de responder mensagem — com esse canal, a loja vende horário até dormindo.</p>
  </div>`;
}

function bindCaptacao(root) {
  root.querySelectorAll("[data-passo]").forEach((input) =>
    input.addEventListener("change", () => {
      const id = input.dataset.passo;
      db.checklist = input.checked
        ? [...new Set([...db.checklist, id])]
        : db.checklist.filter((item) => item !== id);
      saveState(db);
      captacao.notice = "";
      render();
    }));
  const copiar = root.querySelector("#copiar-bio");
  if (copiar) copiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(BIO_SUGERIDA);
      captacao.copied = true;
      render();
      setTimeout(() => { captacao.copied = false; if (tab === "captacao") render(); }, 2500);
    } catch (e) {
      captacao.notice = "Não consegui copiar automaticamente — selecione o texto e copie.";
      render();
    }
  });
}

/* ---------- Troca de abas e renderização ---------- */
let tab = "cliente";
const app = document.getElementById("app");

function render() {
  if (tab === "cliente") { app.innerHTML = clienteHtml(); bindCliente(app); }
  else if (tab === "dona") { app.innerHTML = donaHtml(); bindDona(app); }
  else { app.innerHTML = captacaoHtml(); bindCaptacao(app); }
}
function setTab(next) {
  tab = next;
  document.querySelectorAll("[data-aba]").forEach((btn) => {
    const active = btn.dataset.aba === tab;
    btn.classList.toggle("ativa", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-aba]").forEach((btn) =>
  btn.addEventListener("click", () => setTab(btn.dataset.aba)));

render();
