/* MATIBATIDOS AI MARKETING STUDIO
   App principal + Marketing Manager IA + compatibilidad con Script Writer IA.
   Conserva las claves de almacenamiento existentes y los módulos originales.
*/
"use strict";

const STORAGE_KEY = "matibatidos_ai_marketing_studio_v1";
const AGENT_CONFIG_KEY = "matibatidos_marketing_agent_session_v1";

const initial = {
  campaigns: [
    {id:1,title:"Una combinación que te hace bien",goal:"Promocionar el batido Fresa con Banano y reforzar la identidad natural de la marca.",audience:"Jóvenes y familias",channel:"Instagram · Facebook · TikTok",status:"Borrador"},
    {id:2,title:"Energía para tus días",goal:"Dar visibilidad a los batidos con proteína y conectar con personas activas.",audience:"Personas que entrenan",channel:"Instagram · TikTok",status:"Idea"}
  ],
  scripts: [
    {id:1,title:"Cuando dices que el lunes empiezas",detail:"Vídeo humorístico · 20 segundos · Batidos naturales",status:"Idea"},
    {id:2,title:"Cuidarte también sabe rico",detail:"Publicidad elegante · 30 segundos · Identidad de marca",status:"Borrador"}
  ],
  videos: [
    {id:1,title:"Fresa con Banano — concepto",detail:"Vertical 9:16 · 15 segundos",status:"Idea"},
    {id:2,title:"Energía para tus días — concepto",detail:"Vertical 9:16 · 20 segundos",status:"Pendiente"}
  ],
  approvals: [
    {id:1,title:"Concepto: Una combinación que te hace bien",detail:"Campaña · Revisión conceptual",status:"Pendiente"},
    {id:2,title:"Guion: Cuidarte también sabe rico",detail:"Guion · Revisión de texto",status:"Pendiente"}
  ],
  library: [],
  calendar: []
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(initial);
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(initial),
      ...parsed,
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : structuredClone(initial.campaigns),
      scripts: Array.isArray(parsed.scripts) ? parsed.scripts : structuredClone(initial.scripts),
      videos: Array.isArray(parsed.videos) ? parsed.videos : structuredClone(initial.videos),
      approvals: Array.isArray(parsed.approvals) ? parsed.approvals : structuredClone(initial.approvals),
      library: Array.isArray(parsed.library) ? parsed.library : [],
      calendar: Array.isArray(parsed.calendar) ? parsed.calendar : []
    };
  } catch (e) {
    return structuredClone(initial);
  }
}

let data = loadData();
let currentType = "";
let toastTimer;
let latestMarketingResult = null;
let latestScriptResult = null;
let latestScriptPayload = null;
let latestSavedScriptId = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderAll();
  } catch (error) {
    showToast("No se pudo guardar. La biblioteca puede ocupar demasiado espacio; elimina archivos pesados e inténtalo de nuevo.");
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

const pageNames = {
  dashboard:"Panel principal",
  calendar:"Calendario",
  marketing:"Marketing Manager IA",
  campaigns:"Campañas",
  scripts:"Guiones",
  videos:"Estudio de vídeos",
  library:"Biblioteca multimedia",
  approvals:"Aprobaciones"
};

function navigate(page) {
  $$(".page").forEach(item => item.classList.toggle("active", item.id === "page-" + page));
  $$(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  const crumb = $("#crumb");
  if (crumb) crumb.textContent = pageNames[page] || "Panel principal";
  $("#sidebar")?.classList.remove("open");
  window.scrollTo({top:0, behavior:"smooth"});
}

$$(".nav-item").forEach(button => button.addEventListener("click", () => navigate(button.dataset.page)));
$$("[data-goto]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.goto)));
$("#menuToggle")?.addEventListener("click", () => $("#sidebar")?.classList.toggle("open"));

function renderDashboard() {
  const setText = (selector, value) => { const element = $(selector); if (element) element.textContent = value; };
  setText("#statCampaigns", data.campaigns.length);
  setText("#statScripts", data.scripts.length);
  setText("#statVideos", data.videos.length);
  const pending = data.approvals.filter(item => item.status === "Pendiente").length;
  setText("#statApprovals", pending);
  setText("#approvalCount", pending);

  const upcoming = data.calendar.length
    ? data.calendar.slice(0, 3).map(item => [
        String(item.day || "POR DEFINIR").slice(0, 3).toUpperCase(),
        item.format || "Publicación",
        item.topic || item.title || "Contenido pendiente"
      ])
    : [
        ["LUN","Producto estrella","Fresa con banano"],
        ["MAR","Humor","Situaciones cotidianas"],
        ["MIÉ","Educativo","Ingredientes naturales"]
      ];

  const list = $("#upcomingList");
  if (list) list.innerHTML = upcoming.map(item =>
    `<div class="upcoming-item"><div class="day-box">${escapeHtml(item[0])}</div><div><b>${escapeHtml(item[1])}</b><small>${escapeHtml(item[2])}</small></div></div>`
  ).join("");
}

const week = [
  ["Lunes","🍓","Producto estrella","Fresa con banano","Publicidad elegante"],
  ["Martes","😂","Humor","Situaciones cotidianas","Vídeo divertido"],
  ["Miércoles","🌱","Educativo","Ingredientes naturales","Contenido informativo"],
  ["Jueves","💪","Proteína","Batidos para entrenar","Publicidad comercial"],
  ["Viernes","☕","Experiencia","Ambiente Matibatidos","Contenido emocional"],
  ["Sábado","🎯","Promoción","Oferta o combo","Campaña de ventas"],
  ["Domingo","🍃","Conexión","Estilo de vida saludable","Contenido natural"]
];

function renderCalendar() {
  const grid = $("#weekGrid");
  if (!grid) return;
  if (data.calendar.length) {
    grid.innerHTML = data.calendar.map(item => `
      <article class="day-card">
        <h3>${escapeHtml(item.day || "Día por definir")}</h3>
        <div class="day-emoji">📅</div>
        <b>${escapeHtml(item.topic || item.title || "Publicación")}</b>
        <p>${escapeHtml(item.hook || item.goal || item.description || "")}</p>
        <span class="day-type">${escapeHtml(item.format || item.status || "Borrador")}</span>
      </article>`).join("");
    return;
  }
  grid.innerHTML = week.map(day => `
    <article class="day-card"><h3>${day[0]}</h3><div class="day-emoji">${day[1]}</div>
    <b>${day[2]}</b><p>${day[3]}</p><span class="day-type">${day[4]}</span></article>
  `).join("");
}

function renderCampaigns() {
  const total = $("#campaignTotal");
  if (total) total.textContent = `${data.campaigns.length} campañas`;
  const grid = $("#campaignGrid");
  if (!grid) return;
  grid.innerHTML = data.campaigns.length ? data.campaigns.map(c => `
    <article class="campaign-card">
      <div class="campaign-top"><span class="campaign-symbol">◈</span><span class="state-pill">${escapeHtml(c.status)}</span></div>
      <h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.goal)}</p>
      <div class="campaign-meta"><span>${escapeHtml(c.audience)}</span><span>${escapeHtml(c.channel)}</span></div>
    </article>`).join("") : `<div class="panel-card">Todavía no hay campañas.</div>`;
}

function renderScripts() {
  const list = $("#scriptList");
  if (!list) return;
  list.innerHTML = data.scripts.length ? data.scripts.map(script => `
    <article class="script-card">
      <div class="script-symbol">✎</div>
      <div><h3>${escapeHtml(script.title)}</h3><p>${escapeHtml(script.detail || script.platform || "Guion")}</p></div>
      <span class="state-pill">${escapeHtml(script.status || "Borrador")}</span>
    </article>`).join("") : `<div class="panel-card">Todavía no hay guiones guardados.</div>`;
}

function renderVideos() {
  const grid = $("#videoGrid");
  if (!grid) return;
  grid.innerHTML = data.videos.length ? data.videos.map(video => `
    <article class="video-card"><div class="video-placeholder">▷</div>
      <b>${escapeHtml(video.title)}</b><small>${escapeHtml(video.detail)}</small>
      <small>Estado: ${escapeHtml(video.status)}</small></article>`).join("") :
    `<div class="panel-card">Todavía no hay vídeos registrados.</div>`;
}

function renderLibrary() {
  const grid = $("#libraryGrid");
  if (!grid) return;
  grid.innerHTML = data.library.length ? data.library.map(file => `
    <article class="library-item">
      <div class="library-preview">${file.data ? `<img src="${file.data}" alt="">` : (String(file.type || "").startsWith("video") ? "▷" : "▧")}</div>
      <b>${escapeHtml(file.name)}</b><small>${escapeHtml(file.type || "Archivo")}</small>
    </article>`).join("") :
    `<div class="panel-card"><b>Tu biblioteca está lista.</b><p class="muted">Añade fotografías, logos y vídeos de Matibatidos para tenerlos organizados en este navegador.</p></div>`;
}

function renderApprovals() {
  const list = $("#approvalList");
  if (!list) return;
  list.innerHTML = data.approvals.length ? data.approvals.map(item => `
    <article class="approval-item"><span class="script-symbol">✓</span>
      <div><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.detail)} · ${escapeHtml(item.status)}</small></div>
      ${item.status === "Pendiente" ? `<div class="approval-actions"><button class="mini-btn" data-approve="${item.id}">Aprobar</button><button class="mini-btn reject" data-reject="${item.id}">Rechazar</button></div>` : ""}
    </article>`).join("") : `<div class="panel-card">No hay elementos pendientes de revisión.</div>`;

  $$("[data-approve]").forEach(button => button.addEventListener("click", () => updateApproval(+button.dataset.approve, "Aprobado")));
  $$("[data-reject]").forEach(button => button.addEventListener("click", () => updateApproval(+button.dataset.reject, "Rechazado")));
}

function updateApproval(id, status) {
  const item = data.approvals.find(entry => entry.id === id);
  if (item) {
    item.status = status;
    save();
    showToast(`Elemento ${status.toLowerCase()}.`);
  }
}

function renderAll() {
  renderDashboard();
  renderCalendar();
  renderCampaigns();
  renderScripts();
  renderVideos();
  renderLibrary();
  renderApprovals();
  updateScriptCampaignOptions();
}

function openModal(type) {
  currentType = type;
  const config = {
    campaign:{title:"Crear campaña",fields:[["title","Nombre de la campaña","text",true],["goal","Objetivo y concepto","textarea",true],["audience","Público objetivo","text",false],["channel","Canales","text",false]]},
    script:{title:"Guardar guion",fields:[["title","Título del guion","text",true],["detail","Formato, duración y descripción","textarea",true]]},
    video:{title:"Registrar vídeo",fields:[["title","Nombre del vídeo","text",true],["detail","Formato y duración","text",false]]},
    approval:{title:"Añadir aprobación",fields:[["title","Contenido para revisar","text",true],["detail","Tipo de contenido","text",false]]},
    calendar:{title:"Añadir publicación",fields:[["title","Tema de publicación","text",true],["goal","Descripción","textarea",true],["audience","Día de publicación","text",false]]}
  };
  const selected = config[type];
  if (!selected || !$("#modalFields")) return;
  $("#modalTitle").textContent = selected.title;
  $("#modalFields").innerHTML = selected.fields.map(field => `
    <div class="field"><label for="f-${field[0]}">${field[1]}</label>
      ${field[2] === "textarea" ? `<textarea id="f-${field[0]}" name="${field[0]}" ${field[3] ? "required" : ""}></textarea>` :
      `<input id="f-${field[0]}" name="${field[0]}" type="text" ${field[3] ? "required" : ""}>`}
    </div>`).join("");
  $("#modalBackdrop")?.classList.add("open");
  $("#f-" + selected.fields[0][0])?.focus();
}

function closeModal() {
  $("#modalBackdrop")?.classList.remove("open");
  $("#itemForm")?.reset();
}

$("#closeModal")?.addEventListener("click", closeModal);
$("#cancelModal")?.addEventListener("click", closeModal);
$("#modalBackdrop")?.addEventListener("click", event => {
  if (event.target === $("#modalBackdrop")) closeModal();
});

$("#itemForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const values = Object.fromEntries(formData.entries());
  const id = Date.now();

  if (currentType === "campaign") data.campaigns.unshift({id,...values,status:"Borrador"});
  if (currentType === "script") data.scripts.unshift({id,...values,status:"Idea"});
  if (currentType === "video") data.videos.unshift({id,...values,status:"Idea"});
  if (currentType === "approval") data.approvals.unshift({id,...values,status:"Pendiente"});
  if (currentType === "calendar") data.calendar.unshift({
    id, day:values.audience || "Día por definir", topic:values.title,
    format:"Publicación propuesta", hook:values.goal, goal:values.goal, status:"Borrador"
  });

  save();
  closeModal();
  showToast("Elemento guardado en este navegador.");
});

$("#newCampaignBtn")?.addEventListener("click", () => openModal("campaign"));
$("#newScriptBtn")?.addEventListener("click", () => openModal("script"));
$("#newVideoBtn")?.addEventListener("click", () => openModal("video"));
$("#addCalendarBtn")?.addEventListener("click", () => openModal("calendar"));

$("#fileInput")?.addEventListener("change", async event => {
  const files = [...(event.target.files || [])];
  for (const file of files) {
    if (file.size > 2 * 1024 * 1024) {
      showToast(`${file.name}: supera 2 MB y se omitió.`);
      continue;
    }
    const dataUrl = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
    data.library.push({name:file.name,type:file.type,data:dataUrl});
  }
  save();
  showToast("Archivos añadidos a la biblioteca local.");
  event.target.value = "";
});

const todayLabel = $("#todayLabel");
if (todayLabel) todayLabel.textContent = new Intl.DateTimeFormat("es-NI", {
  day:"numeric", month:"long", year:"numeric"
}).format(new Date());

/* CONEXIÓN COMPARTIDA: MARKETING MANAGER + SCRIPT WRITER */
let agentConfig = {url:"", token:""};
try {
  agentConfig = {...agentConfig, ...JSON.parse(sessionStorage.getItem(AGENT_CONFIG_KEY) || "{}")};
} catch (error) {}

const gasUrlInput = document.getElementById("gasUrl");
const agentTokenInput = document.getElementById("agentToken");
if (gasUrlInput) gasUrlInput.value = agentConfig.url || "";
if (agentTokenInput) agentTokenInput.value = agentConfig.token || "";

function agentMessage(message, kind = "info") {
  const element = document.getElementById("agentConnectionMessage");
  if (element) {
    element.textContent = message;
    element.className = "connection-message " + kind;
  }
}

function validAgentConfig() {
  const url = (gasUrlInput?.value || "").trim();
  const token = (agentTokenInput?.value || "").trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/.test(url)) {
    agentMessage("Revisa la URL: debe ser la URL /exec de una implementación de Apps Script.", "error");
    return false;
  }
  if (token.length < 12) {
    agentMessage("Introduce el código privado configurado en Apps Script (mínimo 12 caracteres).", "error");
    return false;
  }
  agentConfig = {url, token};
  sessionStorage.setItem(AGENT_CONFIG_KEY, JSON.stringify(agentConfig));
  const badge = document.getElementById("aiConnectionBadge");
  if (badge) badge.textContent = "Configuración guardada";
  agentMessage("Configuración guardada solo durante esta sesión.", "success");
  return true;
}

function callAppsScript(action, extra = {}) {
  return new Promise((resolve, reject) => {
    if (!agentConfig.url || !agentConfig.token) {
      reject(new Error("Primero configura la conexión del agente."));
      return;
    }
    const callbackName = "matiJsonp_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const params = new URLSearchParams({action, token:agentConfig.token, callback:callbackName, ...extra});
    const script = document.createElement("script");
    let completed = false;

    const cleanup = () => {
      script.remove();
      try { delete window[callbackName]; } catch (error) { window[callbackName] = undefined; }
    };

    const timer = setTimeout(() => {
      if (completed) return;
      completed = true;
      cleanup();
      reject(new Error("Tiempo de espera agotado. Comprueba el despliegue de Apps Script."));
    }, 60000);

    window[callbackName] = payload => {
      if (completed) return;
      completed = true;
      clearTimeout(timer);
      cleanup();
      payload?.ok ? resolve(payload) : reject(new Error(payload?.error || "Error del servidor."));
    };

    script.onerror = () => {
      if (completed) return;
      completed = true;
      clearTimeout(timer);
      cleanup();
      reject(new Error("No se pudo acceder a Apps Script. Verifica la implementación y el acceso."));
    };

    script.src = agentConfig.url + (agentConfig.url.includes("?") ? "&" : "?") + params.toString();
    document.body.appendChild(script);
  });
}

document.getElementById("saveAgentConfig")?.addEventListener("click", () => {
  if (validAgentConfig()) showToast("Configuración guardada en esta sesión.");
});

document.getElementById("testAgentConnection")?.addEventListener("click", async () => {
  if (!validAgentConfig()) return;
  const button = document.getElementById("testAgentConnection");
  button.disabled = true;
  button.textContent = "Probando...";
  try {
    const result = await callAppsScript("ping");
    const badge = document.getElementById("aiConnectionBadge");
    if (badge) badge.textContent = "Conectado";
    agentMessage("Conexión correcta: " + (result.version || "Marketing Manager API"), "success");
    showToast("Conexión verificada.");
  } catch (error) {
    const badge = document.getElementById("aiConnectionBadge");
    if (badge) badge.textContent = "Error de conexión";
    agentMessage(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Probar conexión";
  }
});

/* MARKETING MANAGER IA */
document.getElementById("marketingBriefForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!validAgentConfig()) return;
  const button = document.getElementById("generateMarketing");
  button.disabled = true;
  button.textContent = "El agente está trabajando...";
  const results = document.getElementById("marketingResults");
  if (results) results.hidden = true;

  const brief = {
    product:document.getElementById("briefProduct")?.value.trim() || "",
    goal:document.getElementById("briefGoal")?.value || "",
    audience:document.getElementById("briefAudience")?.value.trim() || "",
    offer:document.getElementById("briefOffer")?.value.trim() || "",
    notes:document.getElementById("briefNotes")?.value.trim() || ""
  };

  try {
    const response = await callAppsScript("generateMarketing", {brief:JSON.stringify(brief)});
    latestMarketingResult = response.data;
    renderMarketingResult(response.data);
    showToast("El Marketing Manager preparó una propuesta.");
  } catch (error) {
    agentMessage(error.message, "error");
    showToast("No se pudo generar la estrategia.");
  } finally {
    button.disabled = false;
    button.textContent = "✦ Generar estrategia y calendario";
  }
});

function renderMarketingResult(result) {
  const campaigns = Array.isArray(result.campaigns) ? result.campaigns : [];
  const calendar = Array.isArray(result.calendar) ? result.calendar : [];
  const title = document.getElementById("marketingResultTitle");
  const summary = document.getElementById("marketingResultSummary");
  if (title) title.textContent = result.title || "Propuesta de campaña";
  if (summary) summary.textContent = result.strategy_summary || "Propuesta generada por el agente.";

  const campaignContainer = document.getElementById("generatedCampaigns");
  if (campaignContainer) campaignContainer.innerHTML = campaigns.map((campaign, index) => `
    <div class="generated-item"><b>${escapeHtml(campaign.name || "Campaña " + (index + 1))}</b>
      <p>${escapeHtml(campaign.concept || "")}</p>
      <small>Objetivo: ${escapeHtml(campaign.objective || "Por definir")} · Público: ${escapeHtml(campaign.audience || "Por definir")}</small>
      <p><strong>CTA:</strong> ${escapeHtml(campaign.call_to_action || "")}</p></div>`
  ).join("") || "<p class='muted'>No se recibieron campañas.</p>";

  const calendarContainer = document.getElementById("generatedCalendar");
  if (calendarContainer) calendarContainer.innerHTML = calendar.map(day => `
    <div class="generated-day"><b>${escapeHtml(day.day || "Día")}</b>
      <span>${escapeHtml(day.format || "Contenido")}</span><p>${escapeHtml(day.topic || "")}</p>
      <small>${escapeHtml(day.hook || "")}</small></div>`
  ).join("") || "<p class='muted'>No se recibió calendario.</p>";

  const results = document.getElementById("marketingResults");
  if (results) {
    results.hidden = false;
    results.scrollIntoView({behavior:"smooth", block:"start"});
  }
}

document.getElementById("saveMarketingResults")?.addEventListener("click", () => {
  if (!latestMarketingResult) return showToast("No hay resultados para guardar.");
  (latestMarketingResult.campaigns || []).forEach(campaign => {
    data.campaigns.unshift({
      id:Date.now() + Math.floor(Math.random() * 100000),
      title:campaign.name || "Campaña generada por IA",
      goal:[campaign.objective, campaign.concept, campaign.call_to_action].filter(Boolean).join(" · "),
      audience:campaign.audience || "Por definir",
      channel:campaign.channels || "Por definir",
      status:"Borrador IA"
    });
  });
  (latestMarketingResult.calendar || []).forEach(day => {
    data.calendar.unshift({
      id:Date.now() + Math.floor(Math.random() * 100000),
      day:day.day || "Día por definir",
      topic:day.topic || "Publicación propuesta",
      format:day.format || "Contenido",
      hook:day.hook || "",
      status:"Borrador IA"
    });
  });
  save();
  showToast("Campañas y publicaciones guardadas como borradores.");
});

/* SCRIPT WRITER IA
   La lógica se activa cuando la sección HTML contiene los controles correspondientes.
   Si todavía no se ha actualizado index.html, el resto del panel sigue funcionando.
*/
function updateScriptCampaignOptions() {
  const select = document.getElementById("scriptCampaign");
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">Selecciona una campaña (opcional)</option>` +
    data.campaigns.map(campaign => `<option value="${campaign.id}">${escapeHtml(campaign.title)}</option>`).join("");
  if (current) select.value = current;
}

function scriptMessage(message, kind = "info") {
  const element = document.getElementById("scriptGenerationMessage");
  if (element) {
    element.textContent = message;
    element.className = "connection-message " + kind;
  }
}

function formatScriptAsText(result) {
  const lines = [
    result.title || "Guion para Matibatidos",
    result.concept ? "Concepto: " + result.concept : "",
    result.platform ? "Plataforma: " + result.platform : "",
    result.duration ? "Duración: " + result.duration : "",
    "",
    result.opening_hook ? "GANCHO INICIAL\n" + result.opening_hook : ""
  ];
  (Array.isArray(result.scenes) ? result.scenes : []).forEach((scene, index) => {
    lines.push("", `ESCENA ${index + 1}${scene.time ? " · " + scene.time : ""}`);
    if (scene.visual) lines.push("Visual: " + scene.visual);
    if (scene.action) lines.push("Acción: " + scene.action);
    if (scene.voiceover) lines.push("Voz en off: " + scene.voiceover);
    if (scene.dialogue) lines.push("Diálogo: " + scene.dialogue);
    if (scene.on_screen_text) lines.push("Texto en pantalla: " + scene.on_screen_text);
  });
  if (result.voiceover_full) lines.push("", "VOZ EN OFF COMPLETA\n" + result.voiceover_full);
  if (result.visual_direction) lines.push("", "DIRECCIÓN VISUAL\n" + result.visual_direction);
  if (result.music_direction) lines.push("", "MÚSICA\n" + result.music_direction);
  if (result.caption) lines.push("", "COPY\n" + result.caption);
  if (Array.isArray(result.hashtags)) lines.push("", "HASHTAGS\n" + result.hashtags.join(" "));
  if (result.call_to_action) lines.push("", "LLAMADO A LA ACCIÓN\n" + result.call_to_action);
  if (result.video_prompt) lines.push("", "PROMPT DE VÍDEO\n" + result.video_prompt);
  return lines.filter(line => line !== undefined).join("\n");
}

function renderScriptOutput(result) {
  const title = document.getElementById("scriptOutputTitle");
  const meta = document.getElementById("scriptOutputMeta");
  const content = document.getElementById("scriptOutputContent");
  const output = document.getElementById("scriptOutput");
  if (title) title.textContent = result.title || "Guion generado";
  if (meta) meta.textContent = [result.platform, result.duration].filter(Boolean).join(" · ");
  if (content) content.textContent = formatScriptAsText(result);
  if (output) {
    output.hidden = false;
    output.scrollIntoView({behavior:"smooth", block:"start"});
  }
  const status = document.getElementById("scriptOutputStatus");
  if (status) status.textContent = "Generado · Pendiente de guardar";
}

document.getElementById("scriptBriefForm")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!validAgentConfig()) return;
  const button = document.getElementById("generateScriptBtn");
  if (button) {
    button.disabled = true;
    button.textContent = "Creando guion...";
  }
  const campaignId = document.getElementById("scriptCampaign")?.value || "";
  const campaign = data.campaigns.find(item => String(item.id) === String(campaignId));
  const payload = {
    campaign:campaign?.title || document.getElementById("scriptCampaignName")?.value.trim() || "",
    objective:document.getElementById("scriptObjective")?.value.trim() || "",
    concept:document.getElementById("scriptConcept")?.value.trim() || campaign?.goal || "",
    audience:campaign?.audience || document.getElementById("scriptAudience")?.value.trim() || "",
    platform:document.getElementById("scriptPlatform")?.value || "Instagram · TikTok",
    duration:document.getElementById("scriptDuration")?.value || "20 segundos",
    style:document.getElementById("scriptStyle")?.value || "Natural, juvenil y elegante",
    additionalNotes:document.getElementById("scriptNotes")?.value.trim() || ""
  };
  latestScriptPayload = payload;
  latestSavedScriptId = null;
  try {
    const response = await callAppsScript("generateScripts", {brief:JSON.stringify(payload)});
    latestScriptResult = response.data;
    renderScriptOutput(response.data);
    scriptMessage("Guion generado correctamente. Revísalo antes de guardarlo o enviarlo a aprobación.", "success");
    showToast("El Script Writer preparó tu guion.");
  } catch (error) {
    scriptMessage(error.message, "error");
    showToast("No se pudo generar el guion.");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "✦ Generar guion";
    }
  }
});

document.getElementById("copyScriptBtn")?.addEventListener("click", async () => {
  if (!latestScriptResult) return showToast("Primero genera un guion.");
  const text = formatScriptAsText(latestScriptResult);
  try {
    await navigator.clipboard.writeText(text);
    showToast("Guion copiado.");
  } catch (error) {
    const temporary = document.createElement("textarea");
    temporary.value = text;
    document.body.appendChild(temporary);
    temporary.select();
    try {
      document.execCommand("copy");
      showToast("Guion copiado.");
    } catch (copyError) {
      showToast("No se pudo copiar automáticamente en este navegador.");
    }
    temporary.remove();
  }
});

document.getElementById("saveScriptDraftBtn")?.addEventListener("click", () => {
  if (!latestScriptResult) return showToast("Primero genera un guion.");
  if (latestSavedScriptId) return showToast("Este guion ya está guardado.");
  const result = latestScriptResult;
  const payload = latestScriptPayload || {};
  const id = Date.now();
  data.scripts.unshift({
    id,
    title:result.title || "Guion generado por IA",
    detail:[payload.platform || result.platform, payload.duration || result.duration, payload.style].filter(Boolean).join(" · "),
    status:"Borrador IA",
    content:result,
    campaign:payload.campaign || "",
    platform:payload.platform || result.platform || "",
    duration:payload.duration || result.duration || "",
    style:payload.style || "",
    createdAt:new Date().toISOString()
  });
  latestSavedScriptId = id;
  save();
  const status = document.getElementById("scriptOutputStatus");
  if (status) status.textContent = "Guardado como borrador";
  const message = document.getElementById("scriptSaveMessage");
  if (message) message.textContent = "Guion guardado en la sección Guiones.";
  showToast("Guion guardado como borrador.");
});

document.getElementById("sendScriptApprovalBtn")?.addEventListener("click", () => {
  if (!latestScriptResult) return showToast("Primero genera un guion.");
  if (!latestSavedScriptId) {
    const confirmSave = window.confirm("Para enviarlo a aprobación, primero se guardará el guion como borrador. ¿Continuar?");
    if (!confirmSave) return;
    document.getElementById("saveScriptDraftBtn")?.click();
    if (!latestSavedScriptId) return;
  }
  const alreadySent = data.approvals.some(item => item.scriptId === latestSavedScriptId);
  if (alreadySent) return showToast("Este guion ya está en la lista de aprobaciones.");
  const script = data.scripts.find(item => item.id === latestSavedScriptId);
  data.approvals.unshift({
    id:Date.now(),
    title:"Guion: " + (script?.title || latestScriptResult.title || "Guion IA"),
    detail:"Guion IA · Revisión de contenido",
    status:"Pendiente",
    type:"script",
    scriptId:latestSavedScriptId
  });
  save();
  const message = document.getElementById("scriptSaveMessage");
  if (message) message.textContent = "Guion enviado a Aprobaciones.";
  showToast("Guion enviado a Aprobaciones.");
});

/* Fin de la aplicación */
renderAll();
