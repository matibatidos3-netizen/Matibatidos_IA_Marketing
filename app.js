const STORAGE_KEY = "matibatidos_ai_marketing_studio_v1";
const initial = {
  campaigns: [
    {id:1,title:"Una combinación que te hace bien",goal:"Promocionar el batido Fresa con Banano y reforzar la identidad natural de la marca.",audience:"Jóvenes y familias",channel:"Instagram · Facebook · TikTok",status:"Borrador"},
    {id:2,title:"Energía para tus días",goal:"Dar visibilidad a los batidos con proteína y conectar con personas activas.",audience:"Personas que entrenan",channel:"Instagram · TikTok",status:"Idea"}
  ],
  scripts:[
    {id:1,title:"Cuando dices que el lunes empiezas",detail:"Vídeo humorístico · 20 segundos · Batidos naturales",status:"Idea"},
    {id:2,title:"Cuidarte también sabe rico",detail:"Publicidad elegante · 30 segundos · Identidad de marca",status:"Borrador"}
  ],
  videos:[
    {id:1,title:"Fresa con Banano — concepto",detail:"Vertical 9:16 · 15 segundos",status:"Idea"},
    {id:2,title:"Energía para tus días — concepto",detail:"Vertical 9:16 · 20 segundos",status:"Pendiente"}
  ],
  approvals:[
    {id:1,title:"Concepto: Una combinación que te hace bien",detail:"Campaña · Revisión conceptual",status:"Pendiente"},
    {id:2,title:"Guion: Cuidarte también sabe rico",detail:"Guion · Revisión de texto",status:"Pendiente"}
  ],
  library:[]
};
let data = loadData();
let currentType = "";
let toastTimer;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function loadData(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?{...structuredClone(initial),...JSON.parse(saved)}:structuredClone(initial)}catch(e){return structuredClone(initial)}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll()}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showToast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
const pageNames={dashboard:"Panel principal",calendar:"Calendario",campaigns:"Campañas",scripts:"Guiones",videos:"Estudio de vídeos",library:"Biblioteca multimedia",approvals:"Aprobaciones"};
function navigate(page){$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#crumb").textContent=pageNames[page]||"Panel principal";$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.goto)));
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
function renderDashboard(){
 $("#statCampaigns").textContent=data.campaigns.length;$("#statScripts").textContent=data.scripts.length;$("#statVideos").textContent=data.videos.length;$("#statApprovals").textContent=data.approvals.filter(x=>x.status==="Pendiente").length;
 $("#approvalCount").textContent=data.approvals.filter(x=>x.status==="Pendiente").length;
 const days=[["LUN","Producto estrella","Fresa con banano"],["MAR","Humor","Situaciones cotidianas"],["MIÉ","Educativo","Ingredientes naturales"]];
 $("#upcomingList").innerHTML=days.map(x=>`<div class="upcoming-item"><div class="day-box">${x[0]}</div><div><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join("");
}
const week=[
 ["Lunes","🍓","Producto estrella","Fresa con banano","Publicidad elegante"],
 ["Martes","😂","Humor","Situaciones cotidianas","Vídeo divertido"],
 ["Miércoles","🌱","Educativo","Ingredientes naturales","Contenido informativo"],
 ["Jueves","💪","Proteína","Batidos para entrenar","Publicidad comercial"],
 ["Viernes","☕","Experiencia","Ambiente Matibatidos","Contenido emocional"],
 ["Sábado","🎯","Promoción","Oferta o combo","Campaña de ventas"],
 ["Domingo","🍃","Conexión","Estilo de vida saludable","Contenido natural"]
];
function renderCalendar(){$("#weekGrid").innerHTML=week.map((d,i)=>`<article class="day-card"><h3>${d[0]}</h3><div class="day-emoji">${d[1]}</div><b>${d[2]}</b><p>${d[3]}</p><span class="day-type">${d[4]}</span></article>`).join("")}
function renderCampaigns(){
 $("#campaignTotal").textContent=`${data.campaigns.length} campañas`;
 $("#campaignGrid").innerHTML=data.campaigns.length?data.campaigns.map(c=>`<article class="campaign-card"><div class="campaign-top"><span class="campaign-symbol">◈</span><span class="state-pill">${escapeHtml(c.status)}</span></div><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.goal)}</p><div class="campaign-meta"><span>${escapeHtml(c.audience)}</span><span>${escapeHtml(c.channel)}</span></div></article>`).join(""):`<div class="panel-card">Todavía no hay campañas.</div>`;
}
function renderScripts(){$("#scriptList").innerHTML=data.scripts.length?data.scripts.map(s=>`<article class="script-card"><div class="script-symbol">✎</div><div><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.detail)}</p></div><span class="state-pill">${escapeHtml(s.status)}</span></article>`).join(""):`<div class="panel-card">Todavía no hay guiones guardados.</div>`}
function renderVideos(){$("#videoGrid").innerHTML=data.videos.length?data.videos.map(v=>`<article class="video-card"><div class="video-placeholder">▷</div><b>${escapeHtml(v.title)}</b><small>${escapeHtml(v.detail)}</small><small>Estado: ${escapeHtml(v.status)}</small></article>`).join(""):`<div class="panel-card">Todavía no hay vídeos registrados.</div>`}
function renderLibrary(){$("#libraryGrid").innerHTML=data.library.length?data.library.map(f=>`<article class="library-item"><div class="library-preview">${f.data?`<img src="${f.data}" alt="">`:(f.type.startsWith("video")?"▷":"▧")}</div><b>${escapeHtml(f.name)}</b><small>${escapeHtml(f.type||"Archivo")}</small></article>`).join(""):`<div class="panel-card"><b>Tu biblioteca está lista.</b><p class="muted">Añade fotografías, logos y vídeos de Matibatidos para tenerlos organizados en este navegador.</p></div>`}
function renderApprovals(){$("#approvalList").innerHTML=data.approvals.length?data.approvals.map(a=>`<article class="approval-item"><span class="script-symbol">✓</span><div><b>${escapeHtml(a.title)}</b><small>${escapeHtml(a.detail)} · ${escapeHtml(a.status)}</small></div>${a.status==="Pendiente"?`<div class="approval-actions"><button class="mini-btn" data-approve="${a.id}">Aprobar</button><button class="mini-btn reject" data-reject="${a.id}">Rechazar</button></div>`:""}</article>`).join(""):`<div class="panel-card">No hay elementos pendientes de revisión.</div>`;
 $$("[data-approve]").forEach(b=>b.addEventListener("click",()=>updateApproval(+b.dataset.approve,"Aprobado")));
 $$("[data-reject]").forEach(b=>b.addEventListener("click",()=>updateApproval(+b.dataset.reject,"Rechazado")));
}
function updateApproval(id,status){const item=data.approvals.find(x=>x.id===id);if(item){item.status=status;save();showToast(`Elemento ${status.toLowerCase()}.`)}}
function renderAll(){renderDashboard();renderCalendar();renderCampaigns();renderScripts();renderVideos();renderLibrary();renderApprovals()}
function openModal(type){
 currentType=type;const cfg={
 campaign:{title:"Crear campaña",fields:[["title","Nombre de la campaña","text",true],["goal","Objetivo y concepto","textarea",true],["audience","Público objetivo","text",false],["channel","Canales","text",false]]},
 script:{title:"Guardar guion",fields:[["title","Título del guion","text",true],["detail","Formato, duración y descripción","textarea",true]]},
 video:{title:"Registrar vídeo",fields:[["title","Nombre del vídeo","text",true],["detail","Formato y duración","text",false]]},
 approval:{title:"Añadir aprobación",fields:[["title","Contenido para revisar","text",true],["detail","Tipo de contenido","text",false]]},
 calendar:{title:"Añadir publicación",fields:[["title","Tema de publicación","text",true],["goal","Descripción","textarea",true],["audience","Día de publicación","text",false]]}
 };
 const c=cfg[type];$("#modalTitle").textContent=c.title;$("#modalFields").innerHTML=c.fields.map(f=>`<div class="field"><label for="f-${f[0]}">${f[1]}</label>${f[2]==="textarea"?`<textarea id="f-${f[0]}" name="${f[0]}" ${f[3]?"required":""}></textarea>`:`<input id="f-${f[0]}" name="${f[0]}" type="text" ${f[3]?"required":""}>`}</div>`).join("");
 $("#modalBackdrop").classList.add("open");$("#f-"+c.fields[0][0]).focus();
}
function closeModal(){$("#modalBackdrop").classList.remove("open");$("#itemForm").reset()}
$("#closeModal").addEventListener("click",closeModal);$("#cancelModal").addEventListener("click",closeModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target===$("#modalBackdrop"))closeModal()});
$("#itemForm").addEventListener("submit",e=>{
 e.preventDefault();const fd=new FormData(e.target),v=Object.fromEntries(fd.entries()),id=Date.now();
 if(currentType==="campaign")data.campaigns.unshift({id,...v,status:"Borrador"});
 if(currentType==="script")data.scripts.unshift({id,...v,status:"Idea"});
 if(currentType==="video")data.videos.unshift({id,...v,status:"Idea"});
 if(currentType==="approval")data.approvals.unshift({id,...v,status:"Pendiente"});
 if(currentType==="calendar"){data.approvals.unshift({id,title:v.title,detail:`Publicación propuesta · ${v.audience||"Día por definir"} · ${v.goal}`,status:"Pendiente"})}
 save();closeModal();showToast("Elemento guardado en este navegador.");
});
$("#newCampaignBtn").addEventListener("click",()=>openModal("campaign"));
$("#newScriptBtn").addEventListener("click",()=>openModal("script"));
$("#newVideoBtn").addEventListener("click",()=>openModal("video"));
$("#addCalendarBtn").addEventListener("click",()=>openModal("calendar"));
$("#fileInput").addEventListener("change",async e=>{
 const files=[...e.target.files];for(const file of files){if(file.size>2*1024*1024){showToast(`${file.name}: supera 2 MB y se omitió.`);continue}
  const dataUrl=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)});
  data.library.push({name:file.name,type:file.type,data:dataUrl});
 }try{save();showToast("Archivos añadidos a la biblioteca local.")}catch(err){showToast("No se pudo guardar. Prueba con archivos más pequeños.");}
 e.target.value="";
});
$("#todayLabel").textContent=new Intl.DateTimeFormat("es-NI",{day:"numeric",month:"long",year:"numeric"}).format(new Date());
renderAll();
