/* =========================================================
   MATIBATIDOS AI MARKETING STUDIO
   App principal + Marketing Manager + Script Writer
   ========================================================= */

const STORAGE_KEY = "matibatidos_ai_marketing_studio_v1";
const AGENT_CONFIG_KEY = "matibatidos_marketing_agent_session_v1";

const initial = {
  campaigns: [
    {
      id: 1,
      title: "Una combinación que te hace bien",
      goal: "Promocionar el batido Fresa con Banano y reforzar la identidad natural de la marca.",
      audience: "Jóvenes y familias",
      channel: "Instagram · Facebook · TikTok",
      status: "Borrador"
    },
    {
      id: 2,
      title: "Energía para tus días",
      goal: "Dar visibilidad a los batidos con proteína y conectar con personas activas.",
      audience: "Personas que entrenan",
      channel: "Instagram · TikTok",
      status: "Idea"
    }
  ],
  scripts: [
    {
      id: 1,
      title: "Cuando dices que el lunes empiezas",
      detail: "Vídeo humorístico · 20 segundos · Batidos naturales",
      status: "Idea"
    },
    {
      id: 2,
      title: "Cuidarte también sabe rico",
      detail: "Publicidad elegante · 30 segundos · Identidad de marca",
      status: "Borrador"
    }
  ],
  videos: [
    {
      id: 1,
      title: "Fresa con Banano — concepto",
      detail: "Vertical 9:16 · 15 segundos",
      status: "Idea"
    },
    {
      id: 2,
      title: "Energía para tus días — concepto",
      detail: "Vertical 9:16 · 20 segundos",
      status: "Pendiente"
    }
  ],
  approvals: [
    {
      id: 1,
      title: "Concepto: Una combinación que te hace bien",
      detail: "Campaña · Revisión conceptual",
      status: "Pendiente"
    },
    {
      id: 2,
      title: "Guion: Cuidarte también sabe rico",
      detail: "Guion · Revisión de texto",
      status: "Pendiente"
    }
  ],
  library: [],
  calendar: []
};

let data = loadData();
let currentType = "";
let toastTimer;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? { ...structuredClone(initial), ...JSON.parse(saved) }
      : structuredClone(initial);
  } catch (e) {
    return structuredClone(initial);
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  renderAll();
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
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

const pageNames = {
  dashboard: "Panel principal",
  calendar: "Calendario",
  marketing: "Marketing Manager IA",
  campaigns: "Campañas",
  scripts: "Guiones",
  videos: "Estudio de vídeos",
  library: "Biblioteca multimedia",
  approvals: "Aprobaciones"
};

function navigate(page) {
  $$(".page").forEach(section =>
    section.classList.toggle("active", section.id === "page-" + page)
  );

  $$(".nav-item").forEach(button =>
    button.classList.toggle("active", button.dataset.page === page)
  );

  $("#crumb").textContent = pageNames[page] || "Panel principal";
  $("#sidebar").classList.remove("open");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$(".nav-item").forEach(button =>
  button.addEventListener("click", () => navigate(button.dataset.page))
);

$$("[data-goto]").forEach(button =>
  button.addEventListener("click", () => navigate(button.dataset.goto))
);

$("#menuToggle").addEventListener("click", () =>
  $("#sidebar").classList.toggle("open")
);

/* ---------------- PANEL PRINCIPAL ---------------- */

function renderDashboard() {
  $("#statCampaigns").textContent = data.campaigns.length;
  $("#statScripts").textContent = data.scripts.length;
  $("#statVideos").textContent = data.videos.length;

  $("#statApprovals").textContent =
    data.approvals.filter(item => item.status === "Pendiente").length;

  $("#approvalCount").textContent =
    data.approvals.filter(item => item.status === "Pendiente").length;

  const days = data.calendar.length
    ? data.calendar.slice(0, 3).map(item => [
        String(item.day || "DÍA").slice(0, 3).toUpperCase(),
        item.topic || "Publicación",
        item.format || "Contenido"
      ])
    : [
        ["LUN", "Producto estrella", "Fresa con banano"],
        ["MAR", "Humor", "Situaciones cotidianas"],
        ["MIÉ", "Educativo", "Ingredientes naturales"]
      ];

  $("#upcomingList").innerHTML = days.map(item => `
    <div class="upcoming-item">
      <div class="day-box">${escapeHtml(item[0])}</div>
      <div>
        <b>${escapeHtml(item[1])}</b>
        <small>${escapeHtml(item[2])}</small>
      </div>
    </div>
  `).join("");
}

/* ---------------- CALENDARIO ---------------- */

const defaultWeek = [
  ["Lunes", "🍓", "Producto estrella", "Fresa con banano", "Publicidad elegante"],
  ["Martes", "😂", "Humor", "Situaciones cotidianas", "Vídeo divertido"],
  ["Miércoles", "🌱", "Educativo", "Ingredientes naturales", "Contenido informativo"],
  ["Jueves", "💪", "Proteína", "Batidos para entrenar", "Publicidad comercial"],
  ["Viernes", "☕", "Experiencia", "Ambiente Matibatidos", "Contenido emocional"],
  ["Sábado", "🎯", "Promoción", "Oferta o combo", "Campaña de ventas"],
  ["Domingo", "🍃", "Conexión", "Estilo de vida saludable", "Contenido natural"]
];

function renderCalendar() {
  const items = data.calendar.length
    ? data.calendar
    : defaultWeek.map(item => ({
        day: item[0],
        topic: item[2],
        format: item[4],
        hook: item[3],
        goal: ""
      }));

  const emojis = ["🍓", "😂", "🌱", "💪", "☕", "🎯", "🍃"];

  $("#weekGrid").innerHTML = items.map((item, index) => `
    <article class="day-card">
      <h3>${escapeHtml(item.day || "Día")}</h3>
      <div class="day-emoji">${emojis[index % emojis.length]}</div>
      <b>${escapeHtml(item.topic || "Publicación")}</b>
      <p>${escapeHtml(item.hook || item.goal || "")}</p>
      <span class="day-type">${escapeHtml(item.format || "Contenido")}</span>
    </article>
  `).join("");
}

/* ---------------- CAMPAÑAS ---------------- */

function renderCampaigns() {
  $("#campaignTotal").textContent = `${data.campaigns.length} campañas`;

  $("#campaignGrid").innerHTML = data.campaigns.length
    ? data.campaigns.map(campaign => `
      <article class="campaign-card">
        <div class="campaign-top">
          <span class="campaign-symbol">◈</span>
          <span class="state-pill">${escapeHtml(campaign.status)}</span>
        </div>
        <h3>${escapeHtml(campaign.title)}</h3>
        <p>${escapeHtml(campaign.goal)}</p>
        <div class="campaign-meta">
          <span>${escapeHtml(campaign.audience)}</span>
          <span>${escapeHtml(campaign.channel)}</span>
        </div>
      </article>
    `).join("")
    : `<div class="panel-card">Todavía no hay campañas.</div>`;

  refreshScriptCampaignOptions();
}

/* ---------------- GUIONES ---------------- */

function renderScripts() {
  const container = $("#scriptList");

  container.innerHTML = data.scripts.length
    ? data.scripts.map((script, index) => {
        const hasContent = !!script.content;

        return `
          <article class="script-card script-card-enhanced">
            <div class="script-symbol">✎</div>
            <div class="script-card-main">
              <h3>${escapeHtml(script.title)}</h3>
              <p>${escapeHtml(script.detail || "Guion de Matibatidos")}</p>
              ${script.platform
                ? `<small class="script-meta">${escapeHtml(script.platform)} · ${escapeHtml(script.duration || "")}</small>`
                : ""}
              ${hasContent
                ? `<details class="script-details">
                    <summary>Ver guion completo</summary>
                    ${renderSavedScriptContent(script.content)}
                  </details>`
                : ""}
            </div>
            <span class="state-pill">${escapeHtml(script.status)}</span>
          </article>
        `;
      }).join("")
    : `<div class="panel-card">Todavía no hay guiones guardados.</div>`;
}

function renderSavedScriptContent(content) {
  if (!content || typeof content !== "object") return "";

  const scenes = Array.isArray(content.scenes) ? content.scenes : [];

  return `
    <div class="saved-script-content">
      <p><b>Concepto:</b> ${escapeHtml(content.concept || "")}</p>
      ${scenes.map(scene => `
        <div class="saved-scene">
          <b>Escena ${escapeHtml(scene.number)} · ${escapeHtml(scene.seconds)} segundos</b>
          <p><b>Visual:</b> ${escapeHtml(scene.visual || "")}</p>
          <p><b>Acción:</b> ${escapeHtml(scene.action || "")}</p>
          <p><b>Voz:</b> ${escapeHtml(scene.voiceover || "")}</p>
          <p><b>Diálogo:</b> ${escapeHtml(scene.dialogue || "")}</p>
          <p><b>Texto:</b> ${escapeHtml(scene.on_screen_text || "")}</p>
        </div>
      `).join("")}
      <p><b>Dirección visual:</b> ${escapeHtml(content.visual_direction || "")}</p>
      <p><b>Música:</b> ${escapeHtml(content.music_direction || "")}</p>
      <p><b>Prompt de vídeo:</b> ${escapeHtml(content.video_prompt || "")}</p>
      <p><b>Descripción:</b> ${escapeHtml(content.caption || "")}</p>
      <p><b>Hashtags:</b> ${escapeHtml((content.hashtags || []).join(" "))}</p>
      <p><b>CTA:</b> ${escapeHtml(content.call_to_action || "")}</p>
      <button type="button" class="mini-btn copy-script-prompt">Copiar prompt de vídeo</button>
    </div>
  `;
}

/* ---------------- VÍDEOS ---------------- */

function renderVideos() {
  $("#videoGrid").innerHTML = data.videos.length
    ? data.videos.map(video => `
      <article class="video-card">
        <div class="video-placeholder">▷</div>
        <b>${escapeHtml(video.title)}</b>
        <small>${escapeHtml(video.detail)}</small>
        <small>Estado: ${escapeHtml(video.status)}</small>
      </article>
    `).join("")
    : `<div class="panel-card">Todavía no hay vídeos registrados.</div>`;
}

/* ---------------- BIBLIOTECA ---------------- */

function renderLibrary() {
  $("#libraryGrid").innerHTML = data.library.length
    ? data.library.map(file => `
      <article class="library-item">
        <div class="library-preview">
          ${file.data
            ? `<img src="${file.data}" alt="">`
            : (String(file.type || "").startsWith("video") ? "▷" : "▧")}
        </div>
        <b>${escapeHtml(file.name)}</b>
        <small>${escapeHtml(file.type || "Archivo")}</small>
      </article>
    `).join("")
    : `
      <div class="panel-card">
        <b>Tu biblioteca está lista.</b>
        <p class="muted">Añade fotografías, logos y vídeos de Matibatidos para tenerlos organizados en este navegador.</p>
      </div>
    `;
}

/* ---------------- APROBACIONES ---------------- */

function renderApprovals() {
  $("#approvalList").innerHTML = data.approvals.length
    ? data.approvals.map(item => `
      <article class="approval-item">
        <span class="script-symbol">✓</span>
        <div>
          <b>${escapeHtml(item.title)}</b>
          <small>${escapeHtml(item.detail)} · ${escapeHtml(item.status)}</small>
        </div>
        ${item.status === "Pendiente" ? `
          <div class="approval-actions">
            <button class="mini-btn" data-approve="${item.id}">Aprobar</button>
            <button class="mini-btn reject" data-reject="${item.id}">Rechazar</button>
          </div>
        ` : ""}
      </article>
    `).join("")
    : `<div class="panel-card">No hay elementos pendientes de revisión.</div>`;

  $$("[data-approve]").forEach(button =>
    button.addEventListener("click", () =>
      updateApproval(+button.dataset.approve, "Aprobado")
    )
  );

  $$("[data-reject]").forEach(button =>
    button.addEventListener("click", () =>
      updateApproval(+button.dataset.reject, "Rechazado")
    )
  );
}

function updateApproval(id, status) {
  const item = data.approvals.find(entry => entry.id === id);

  if (item) {
    item.status = status;
    save();
    showToast(`Elemento ${status.toLowerCase()}.`);
  }
}

/* ---------------- RENDER GENERAL ---------------- */

function renderAll() {
  renderDashboard();
  renderCalendar();
  renderCampaigns();
  renderScripts();
  renderVideos();
  renderLibrary();
  renderApprovals();
}

/* ---------------- MODALES EXISTENTES ---------------- */

function openModal(type) {
  currentType = type;

  const config = {
    campaign: {
      title: "Crear campaña",
      fields: [
        ["title", "Nombre de la campaña", "text", true],
        ["goal", "Objetivo y concepto", "textarea", true],
        ["audience", "Público objetivo", "text", false],
        ["channel", "Canales", "text", false]
      ]
    },
    script: {
      title: "Guardar guion",
      fields: [
        ["title", "Título del guion", "text", true],
        ["detail", "Formato, duración y descripción", "textarea", true]
      ]
    },
    video: {
      title: "Registrar vídeo",
      fields: [
        ["title", "Nombre del vídeo", "text", true],
        ["detail", "Formato y duración", "text", false]
      ]
    },
    approval: {
      title: "Añadir aprobación",
      fields: [
        ["title", "Contenido para revisar", "text", true],
        ["detail", "Tipo de contenido", "text", false]
      ]
    },
    calendar: {
      title: "Añadir publicación",
      fields: [
        ["title", "Tema de publicación", "text", true],
        ["goal", "Descripción", "textarea", true],
        ["audience", "Día de publicación", "text", false]
      ]
    }
  };

  const configItem = config[type];

  $("#modalTitle").textContent = configItem.title;

  $("#modalFields").innerHTML = configItem.fields.map(field => `
    <div class="field">
      <label for="f-${field[0]}">${field[1]}</label>
      ${field[2] === "textarea"
        ? `<textarea id="f-${field[0]}" name="${field[0]}" ${field[3] ? "required" : ""}></textarea>`
        : `<input id="f-${field[0]}" name="${field[0]}" type="text" ${field[3] ? "required" : ""}>`}
    </div>
  `).join("");

  $("#modalBackdrop").classList.add("open");
  $("#f-" + configItem.fields[0][0]).focus();
}

function closeModal() {
  $("#modalBackdrop").classList.remove("open");
  $("#itemForm").reset();
}

$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);

$("#modalBackdrop").addEventListener("click", event => {
  if (event.target === $("#modalBackdrop")) closeModal();
});

$("#itemForm").addEventListener("submit", event => {
  event.preventDefault();

  const formData = new FormData(event.target);
  const values = Object.fromEntries(formData.entries());
  const id = Date.now();

  if (currentType === "campaign") {
    data.campaigns.unshift({ id, ...values, status: "Borrador" });
  }

  if (currentType === "script") {
    data.scripts.unshift({ id, ...values, status: "Idea" });
  }

  if (currentType === "video") {
    data.videos.unshift({ id, ...values, status: "Idea" });
  }

  if (currentType === "approval") {
    data.approvals.unshift({ id, ...values, status: "Pendiente" });
  }

  if (currentType === "calendar") {
    data.calendar.push({
      id,
      day: values.audience || "Por definir",
      topic: values.title,
      hook: values.goal,
      format: "Publicación"
    });
  }

  save();
  closeModal();
  showToast("Elemento guardado en este navegador.");
});

$("#newCampaignBtn").addEventListener("click", () => openModal("campaign"));
$("#newScriptBtn").addEventListener("click", () => openModal("script"));
$("#newVideoBtn").addEventListener("click", () => openModal("video"));
$("#addCalendarBtn").addEventListener("click", () => openModal("calendar"));

/* ---------------- ARCHIVOS ---------------- */

$("#fileInput").addEventListener("change", async event => {
  const files = [...event.target.files];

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

    data.library.push({
      name: file.name,
      type: file.type,
      data: dataUrl
    });
  }

  try {
    save();
    showToast("Archivos añadidos a la biblioteca local.");
  } catch (error) {
    showToast("No se pudo guardar. Prueba con archivos más pequeños.");
  }

  event.target.value = "";
});

$("#todayLabel").textContent = new Intl.DateTimeFormat("es-NI", {
  day: "numeric",
  month: "long",
  year: "numeric"
}).format(new Date());

/* =========================================================
   CONEXIÓN COMPARTIDA CON GOOGLE APPS SCRIPT
   ========================================================= */

let agentConfig = { url: "", token: "" };
let latestMarketingResult = null;
let latestScriptResult = null;

try {
  agentConfig = {
    ...agentConfig,
    ...JSON.parse(sessionStorage.getItem(AGENT_CONFIG_KEY) || "{}")
  };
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
    agentMessage(
      "Revisa la URL: debe ser la URL /exec de una implementación de Apps Script.",
      "error"
    );
    return false;
  }

  if (token.length < 12) {
    agentMessage(
      "Introduce el código privado configurado en Apps Script.",
      "error"
    );
    return false;
  }

  agentConfig = { url, token };

  sessionStorage.setItem(
    AGENT_CONFIG_KEY,
    JSON.stringify(agentConfig)
  );

  document.getElementById("aiConnectionBadge").textContent =
    "Configuración guardada";

  agentMessage("Configuración guardada solo durante esta sesión.", "success");

  return true;
}

function callAppsScript(action, extra = {}) {
  return new Promise((resolve, reject) => {
    if (!agentConfig.url || !agentConfig.token) {
      reject(new Error("Primero configura la conexión del agente."));
      return;
    }

    const callback =
      "matiJsonp_" + Date.now() + "_" +
      Math.floor(Math.random() * 100000);

    const params = new URLSearchParams({
      action,
      token: agentConfig.token,
      callback,
      ...extra
    });

    const script = document.createElement("script");
    let completed = false;

    const cleanup = () => {
      script.remove();

      try {
        delete window[callback];
      } catch (error) {
        window[callback] = undefined;
      }
    };

    const timer = setTimeout(() => {
      if (completed) return;

      completed = true;
      cleanup();

      reject(new Error(
        "Tiempo de espera agotado. Comprueba el despliegue de Apps Script."
      ));
    }, 90000);

    window[callback] = payload => {
      if (completed) return;

      completed = true;
      clearTimeout(timer);
      cleanup();

      payload?.ok
        ? resolve(payload)
        : reject(new Error(payload?.error || "Error del servidor."));
    };

    script.onerror = () => {
      if (completed) return;

      completed = true;
      clearTimeout(timer);
      cleanup();

      reject(new Error(
        "No se pudo acceder a Apps Script. Verifica la implementación y el acceso."
      ));
    };

    script.src =
      agentConfig.url +
      (agentConfig.url.includes("?") ? "&" : "?") +
      params.toString();

    document.body.appendChild(script);
  });
}

/* ---------------- CONEXIÓN Y PRUEBA ---------------- */

document.getElementById("saveAgentConfig")?.addEventListener("click", () => {
  if (validAgentConfig()) {
    showToast("Configuración guardada en esta sesión.");
  }
});

document.getElementById("testAgentConnection")?.addEventListener("click", async () => {
  if (!validAgentConfig()) return;

  const button = document.getElementById("testAgentConnection");

  button.disabled = true;
  button.textContent = "Probando...";

  try {
    const response = await callAppsScript("ping");

    document.getElementById("aiConnectionBadge").textContent = "Conectado";

    agentMessage(
      "Conexión correcta: " + (response.version || "Marketing Manager API"),
      "success"
    );

    showToast("Conexión verificada.");

  } catch (error) {
    document.getElementById("aiConnectionBadge").textContent =
      "Error de conexión";

    agentMessage(error.message, "error");

  } finally {
    button.disabled = false;
    button.textContent = "Probar conexión";
  }
});

/* =========================================================
   MARKETING MANAGER IA
   ========================================================= */

document.getElementById("marketingBriefForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!validAgentConfig()) return;

  const button = document.getElementById("generateMarketing");

  button.disabled = true;
  button.textContent = "El agente está trabajando...";

  document.getElementById("marketingResults").hidden = true;

  const brief = {
    product: document.getElementById("briefProduct").value.trim(),
    goal: document.getElementById("briefGoal").value,
    audience: document.getElementById("briefAudience").value.trim(),
    offer: document.getElementById("briefOffer").value.trim(),
    notes: document.getElementById("briefNotes").value.trim()
  };

  try {
    const response = await callAppsScript("generateMarketing", {
      brief: JSON.stringify(brief)
    });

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
  const campaigns = Array.isArray(result.campaigns)
    ? result.campaigns
    : [];

  const calendar = Array.isArray(result.calendar)
    ? result.calendar
    : [];

  document.getElementById("marketingResultTitle").textContent =
    result.title || "Propuesta de campaña";

  document.getElementById("marketingResultSummary").textContent =
    result.strategy_summary || "Propuesta generada por el agente.";

  document.getElementById("generatedCampaigns").innerHTML =
    campaigns.map((campaign, index) => `
      <div class="generated-item">
        <b>${escapeHtml(campaign.name || "Campaña " + (index + 1))}</b>
        <p>${escapeHtml(campaign.concept || "")}</p>
        <small>
          Objetivo: ${escapeHtml(campaign.objective || "Por definir")}
          · Público: ${escapeHtml(campaign.audience || "Por definir")}
        </small>
        <p><strong>CTA:</strong> ${escapeHtml(campaign.call_to_action || "")}</p>
      </div>
    `).join("") || "<p class='muted'>No se recibieron campañas.</p>";

  document.getElementById("generatedCalendar").innerHTML =
    calendar.map(day => `
      <div class="generated-day">
        <b>${escapeHtml(day.day || "Día")}</b>
        <span>${escapeHtml(day.format || "Contenido")}</span>
        <p>${escapeHtml(day.topic || "")}</p>
        <small>${escapeHtml(day.hook || "")}</small>
      </div>
    `).join("") || "<p class='muted'>No se recibió calendario.</p>";

  document.getElementById("marketingResults").hidden = false;

  document.getElementById("marketingResults").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

document.getElementById("saveMarketingResults")?.addEventListener("click", () => {
  if (!latestMarketingResult) {
    return showToast("No hay resultados para guardar.");
  }

  (latestMarketingResult.campaigns || []).forEach(campaign => {
    data.campaigns.unshift({
      id: Date.now() + Math.floor(Math.random() * 100000),
      title: campaign.name || "Campaña generada por IA",
      goal: [
        campaign.objective,
        campaign.concept,
        campaign.call_to_action
      ].filter(Boolean).join(" · "),
      audience: campaign.audience || "Por definir",
      channel: campaign.channels || "Por definir",
      status: "Borrador IA",
      aiDetails: {
        objective: campaign.objective || "",
        concept: campaign.concept || "",
        audience: campaign.audience || "",
        channels: campaign.channels || "",
        call_to_action: campaign.call_to_action || ""
      }
    });
  });

  if (Array.isArray(latestMarketingResult.calendar)) {
    data.calendar = latestMarketingResult.calendar.map((day, index) => ({
      id: Date.now() + index,
      day: day.day,
      topic: day.topic,
      format: day.format,
      hook: day.hook,
      goal: day.goal,
      status: "Borrador IA"
    }));
  }

  save();

  showToast("Campañas y calendario guardados como borradores.");
});

/* =========================================================
   SCRIPT WRITER IA — INTERFAZ INTEGRADA
   ========================================================= */

let scriptWriterInitialized = false;

function addScriptWriterStyles() {
  if (document.getElementById("scriptWriterStyles")) return;

  const style = document.createElement("style");
  style.id = "scriptWriterStyles";

  style.textContent = `
    .script-ai-panel {
      background:#fff;
      border:1px solid #e7eae5;
      border-radius:13px;
      padding:19px;
      margin-bottom:19px;
      box-shadow:0 4px 15px rgba(35,55,40,.025);
    }

    .script-ai-heading {
      display:flex;
      align-items:center;
      gap:12px;
      margin-bottom:15px;
    }

    .script-ai-icon {
      width:43px;
      height:43px;
      border-radius:12px;
      background:#edf2e9;
      color:#416547;
      display:grid;
      place-items:center;
      font-size:22px;
      flex:none;
    }

    .script-ai-heading h3 {
      font-size:15px;
      margin:0 0 4px;
    }

    .script-ai-heading p {
      font-size:10px;
      line-height:1.5;
      color:#77847a;
      margin:0;
    }

    .script-ai-grid {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:0 14px;
    }

    .script-ai-panel .field {
      margin:9px 0;
    }

    .script-ai-panel .field input,
    .script-ai-panel .field select,
    .script-ai-panel .field textarea {
      width:100%;
      border:1px solid #dfe5dd;
      border-radius:8px;
      padding:10px;
      background:#fff;
      color:#28392d;
      font-size:11px;
    }

    .script-ai-panel .field textarea {
      min-height:68px;
      resize:vertical;
    }

    .script-ai-actions {
      display:flex;
      flex-wrap:wrap;
      gap:9px;
      margin-top:12px;
    }

    .script-ai-actions button {
      font-size:10px;
    }

    .script-ai-result {
      margin-top:17px;
      border-top:1px solid #edf0ec;
      padding-top:16px;
    }

    .script-ai-result h3 {
      font-size:15px;
      margin-bottom:9px;
    }

    .script-ai-result p {
      font-size:11px;
      line-height:1.6;
      color:#69766c;
    }

    .script-ai-scene {
      background:#f7f8f5;
      border:1px solid #e7eae5;
      border-radius:9px;
      padding:12px;
      margin:10px 0;
    }

    .script-ai-scene h4 {
      font-size:11px;
      margin:0 0 8px;
      color:#385640;
    }

    .script-ai-scene p {
      margin:5px 0;
      font-size:10px;
    }

    .script-ai-copy {
      width:100%;
      text-align:left;
      background:#f0f3ed;
      border:0;
      border-radius:8px;
      padding:12px;
      color:#455449;
      font-size:10px;
      line-height:1.6;
      margin:8px 0;
      overflow-wrap:anywhere;
    }

    .script-ai-notice {
      font-size:9px;
      color:#859087;
      line-height:1.6;
      margin-top:11px;
    }

    .script-card-enhanced {
      align-items:flex-start;
    }

    .script-card-main {
      min-width:0;
      flex:1;
    }

    .script-meta {
      display:block;
      color:#718274;
      font-size:9px;
      margin-top:6px;
    }

    .script-details {
      margin-top:10px;
      font-size:10px;
      color:#657268;
    }

    .script-details summary {
      cursor:pointer;
      color:#42684a;
      font-weight:700;
      padding:5px 0;
    }

    .saved-script-content {
      background:#f7f8f5;
      border-radius:8px;
      padding:12px;
      margin-top:8px;
      line-height:1.6;
      overflow-wrap:anywhere;
    }

    .saved-script-content p {
      font-size:10px;
      margin:6px 0;
    }

    .saved-scene {
      border-top:1px solid #e6ebe4;
      padding:9px 0;
    }

    .saved-scene > b {
      font-size:10px;
      color:#385640;
    }

    @media(max-width:720px) {
      .script-ai-grid {
        grid-template-columns:1fr;
      }

      .script-ai-panel {
        padding:14px;
      }

      .script-ai-actions button {
        flex:1;
      }
    }
  `;

  document.head.appendChild(style);
}

function initializeScriptWriter() {
  if (scriptWriterInitialized) return;

  const page = document.getElementById("page-scripts");
  const scriptList = document.getElementById("scriptList");

  if (!page || !scriptList) return;

  addScriptWriterStyles();

  const panel = document.createElement("article");
  panel.className = "script-ai-panel";
  panel.id = "scriptWriterPanel";

  panel.innerHTML = `
    <div class="script-ai-heading">
      <div class="script-ai-icon">✦</div>
      <div>
        <h3>Script Writer IA</h3>
        <p>Convierte tus campañas en guiones audiovisuales listos para producir.</p>
      </div>
    </div>

    <form id="scriptWriterForm">
      <div class="script-ai-grid">
        <div class="field">
          <label for="scriptCampaign">Campaña de origen</label>
          <select id="scriptCampaign" required></select>
        </div>

        <div class="field">
          <label for="scriptPlatform">Plataforma</label>
          <select id="scriptPlatform">
            <option value="TikTok">TikTok</option>
            <option value="Instagram Reels">Instagram Reels</option>
            <option value="Facebook Reels">Facebook Reels</option>
            <option value="Vídeo vertical multiplataforma">Vídeo vertical multiplataforma</option>
          </select>
        </div>

        <div class="field">
          <label for="scriptDuration">Duración</label>
          <select id="scriptDuration">
            <option value="15 segundos">15 segundos</option>
            <option value="30 segundos" selected>30 segundos</option>
            <option value="45 segundos">45 segundos</option>
            <option value="60 segundos">60 segundos</option>
          </select>
        </div>

        <div class="field">
          <label for="scriptStyle">Estilo creativo</label>
          <select id="scriptStyle">
            <option value="Humor cotidiano">Humor cotidiano</option>
            <option value="Publicidad elegante">Publicidad elegante</option>
            <option value="Educativo">Educativo</option>
            <option value="Realista y cinematográfico">Realista y cinematográfico</option>
            <option value="Detrás de cámaras">Detrás de cámaras</option>
            <option value="Combinación de humor y publicidad elegante">Humor + publicidad elegante</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label for="scriptExtraInstructions">Indicaciones adicionales (opcional)</label>
        <textarea id="scriptExtraInstructions" placeholder="Ej. Que aparezca un vaso de Fresa con Banano, una escena divertida y un cierre elegante con el slogan de Matibatidos."></textarea>
      </div>

      <button class="primary-btn" id="generateScriptButton" type="submit">
        ✦ Generar guion con IA
      </button>
    </form>

    <div class="script-ai-notice">
      El guion se genera como borrador. Tú revisas y autorizas antes de producir o publicar.
    </div>

    <div class="script-ai-result" id="scriptWriterResult" hidden>
      <div class="panel-heading">
        <div>
          <div class="eyebrow">GUION GENERADO</div>
          <h3 id="scriptResultTitle">Nuevo guion</h3>
        </div>
      </div>

      <div id="scriptResultContent"></div>

      <div class="script-ai-actions">
        <button class="primary-btn" id="saveGeneratedScript" type="button">
          Guardar guion como borrador
        </button>
        <button class="secondary-btn" id="copyGeneratedScript" type="button">
          Copiar guion completo
        </button>
      </div>
    </div>
  `;

  page.insertBefore(panel, scriptList);

  refreshScriptCampaignOptions();

  document.getElementById("scriptWriterForm")
    .addEventListener("submit", generateScriptFromCampaign);

  document.getElementById("saveGeneratedScript")
    .addEventListener("click", saveGeneratedScript);

  document.getElementById("copyGeneratedScript")
    .addEventListener("click", copyGeneratedScript);

  scriptWriterInitialized = true;
}

function refreshScriptCampaignOptions() {
  const select = document.getElementById("scriptCampaign");

  if (!select) return;

  const previousValue = select.value;

  if (!data.campaigns.length) {
    select.innerHTML = `<option value="">Primero crea una campaña</option>`;
    return;
  }

  select.innerHTML = data.campaigns.map(campaign => `
    <option value="${campaign.id}">
      ${escapeHtml(campaign.title)}
    </option>
  `).join("");

  if (
    previousValue &&
    data.campaigns.some(campaign => String(campaign.id) === previousValue)
  ) {
    select.value = previousValue;
  }
}

async function generateScriptFromCampaign(event) {
  event.preventDefault();

  if (!validAgentConfig()) {
    navigate("marketing");
    return;
  }

  const campaignId = document.getElementById("scriptCampaign").value;

  const campaign = data.campaigns.find(
    item => String(item.id) === String(campaignId)
  );

  if (!campaign) {
    showToast("Selecciona una campaña válida.");
    return;
  }

  const button = document.getElementById("generateScriptButton");

  const details = campaign.aiDetails || {};

  const brief = {
    campaign: campaign.title,
    objective: details.objective || campaign.goal || "",
    concept: details.concept || campaign.goal || "",
    audience: details.audience || campaign.audience || "",
    platform: document.getElementById("scriptPlatform").value,
    duration: document.getElementById("scriptDuration").value,
    style: document.getElementById("scriptStyle").value,
    extraInstructions: document.getElementById("scriptExtraInstructions").value.trim()
  };

  button.disabled = true;
  button.textContent = "Script Writer está creando...";

  document.getElementById("scriptWriterResult").hidden = true;

  try {
    const response = await callAppsScript("generateScripts", {
      brief: JSON.stringify(brief)
    });

    latestScriptResult = {
      ...response.data,
      campaignId: campaign.id
    };

    renderGeneratedScript(latestScriptResult);

    showToast("Script Writer generó tu guion.");

  } catch (error) {
    agentMessage(error.message, "error");
    showToast("No se pudo generar el guion.");

  } finally {
    button.disabled = false;
    button.textContent = "✦ Generar guion con IA";
  }
}

function renderGeneratedScript(script) {
  const scenes = Array.isArray(script.scenes) ? script.scenes : [];

  document.getElementById("scriptResultTitle").textContent =
    script.title || "Guion Matibatidos";

  const html = `
    <p><b>Campaña:</b> ${escapeHtml(script.campaign)}</p>
    <p><b>Plataforma:</b> ${escapeHtml(script.platform)} ·
       <b>Duración:</b> ${escapeHtml(script.duration)} ·
       <b>Estilo:</b> ${escapeHtml(script.style)}</p>

    <p><b>Concepto:</b> ${escapeHtml(script.concept)}</p>
    <p><b>Objetivo:</b> ${escapeHtml(script.objective)}</p>

    <h3>Escenas del vídeo</h3>

    ${scenes.map(scene => `
      <div class="script-ai-scene">
        <h4>Escena ${escapeHtml(scene.number)} · ${escapeHtml(scene.seconds)} segundos</h4>
        <p><b>Visual:</b> ${escapeHtml(scene.visual)}</p>
        <p><b>Acción:</b> ${escapeHtml(scene.action)}</p>
        <p><b>Narración:</b> ${escapeHtml(scene.voiceover)}</p>
        <p><b>Diálogo:</b> ${escapeHtml(scene.dialogue)}</p>
        <p><b>Texto en pantalla:</b> ${escapeHtml(scene.on_screen_text)}</p>
      </div>
    `).join("")}

    <h3>Narración completa</h3>
    <div class="script-ai-copy">${escapeHtml(script.voiceover_full)}</div>

    <h3>Dirección visual</h3>
    <p>${escapeHtml(script.visual_direction)}</p>

    <h3>Música y ambiente</h3>
    <p>${escapeHtml(script.music_direction)}</p>

    <h3>Prompt para generar el vídeo con IA</h3>
    <div class="script-ai-copy">${escapeHtml(script.video_prompt)}</div>

    <h3>Texto para publicar</h3>
    <div class="script-ai-copy">${escapeHtml(script.caption)}</div>

    <p><b>Hashtags:</b> ${escapeHtml((script.hashtags || []).join(" "))}</p>
    <p><b>Llamada a la acción:</b> ${escapeHtml(script.call_to_action)}</p>
  `;

  document.getElementById("scriptResultContent").innerHTML = html;

  document.getElementById("scriptWriterResult").hidden = false;

  document.getElementById("scriptWriterResult").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function saveGeneratedScript() {
  if (!latestScriptResult) {
    return showToast("Primero genera un guion.");
  }

  const result = latestScriptResult;

  const id = Date.now();

  data.scripts.unshift({
    id,
    title: result.title || "Guion generado por IA",
    detail: [
      result.style,
      result.duration,
      result.platform
    ].filter(Boolean).join(" · "),
    status: "Borrador IA",
    platform: result.platform,
    duration: result.duration,
    campaignId: result.campaignId,
    content: result
  });

  data.approvals.unshift({
    id: id + 1,
    title: "Guion: " + (result.title || "Nuevo guion"),
    detail: [
      "Script Writer IA",
      result.platform,
      result.duration
    ].filter(Boolean).join(" · "),
    status: "Pendiente"
  });

  save();

  showToast("Guion guardado y enviado a Aprobaciones.");
}

function copyGeneratedScript() {
  if (!latestScriptResult) {
    return showToast("No hay un guion para copiar.");
  }

  const script = latestScriptResult;

  const text = [
    script.title,
    "Campaña: " + script.campaign,
    "Plataforma: " + script.platform,
    "Duración: " + script.duration,
    "Estilo: " + script.style,
    "",
    "CONCEPTO",
    script.concept,
    "",
    "ESCENAS",
    ...(script.scenes || []).map(scene => [
      "Escena " + scene.number + " (" + scene.seconds + " segundos)",
      "Visual: " + scene.visual,
      "Acción: " + scene.action,
      "Narración: " + scene.voiceover,
      "Diálogo: " + scene.dialogue,
      "Texto: " + scene.on_screen_text
    ].join("\n")),
    "",
    "NARRACIÓN COMPLETA",
    script.voiceover_full,
    "",
    "DIRECCIÓN VISUAL",
    script.visual_direction,
    "",
    "MÚSICA",
    script.music_direction,
    "",
    "PROMPT DE VÍDEO",
    script.video_prompt,
    "",
    "TEXTO DE PUBLICACIÓN",
    script.caption,
    "",
    "HASHTAGS",
    (script.hashtags || []).join(" "),
    "",
    "LLAMADA A LA ACCIÓN",
    script.call_to_action
  ].join("\n");

  copyText(text);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast("Texto copiado."))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");

  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
    showToast("Texto copiado.");
  } catch (error) {
    showToast("No se pudo copiar automáticamente.");
  }

  textarea.remove();
}

/* Copiar prompt desde los guiones guardados */

document.addEventListener("click", event => {
  const button = event.target.closest(".copy-script-prompt");

  if (!button) return;

  const card = button.closest(".script-card");
  const index = $$(".script-card").indexOf(card);
  const script = data.scripts[index];

  if (script && script.content && script.content.video_prompt) {
    copyText(script.content.video_prompt);
  }
});

/* ---------------- INICIALIZACIÓN ---------------- */

renderAll();
initializeScriptWriter();
