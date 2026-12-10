[server.js](https://github.com/user-attachments/files/36177807/server.js)

[flow-app-render-2.zip](https://github.com/user-attachments/files/36143882/flow-app-render-2.zip)
[index.html](https://github.com/user-attachments/files/36177865/index.html)<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flow</title>
<style>
  /* Mismo diseño que Flow dentro de Muse: negro minimalista, limpio
     y con aire. Solo el Chat va en marrón rojizo/terracota, y un
     pedido en cocina se pone amarillo a los 10 min y rojo a los 15. */
  :root{
    color-scheme:dark;
    --bg:#0a0a0a; --surface:#121212; --surface-alt:#1d1d1d;
    --text:#f5f5f5; --dim:#a8a8a8; --border:#2b2b2b;
    --accent:#f5f5f5; --on-accent:#0a0a0a; --radius:10px;
    --chat-bg:#2b160e; --chat-surface:#3d2013; --chat-bubble:#9c4221;
    --chat-bubble-pinned:#7c2d12; --chat-text:#fff7ed; --chat-dim:#e0bda9;
    --chat-border:#7a4326;
  }
  *{box-sizing:border-box;margin:0}
  body{font-family:-apple-system,"Segoe UI",system-ui,sans-serif;background:var(--bg);color:var(--text)}
  button,input,select,textarea{font:inherit;color:inherit}
  button{cursor:pointer}
  button:disabled{opacity:.5;cursor:default}
  .hidden{display:none!important}
  .muted{color:var(--dim)} .small{font-size:13px} .tabular{font-variant-numeric:tabular-nums}
  h2{font-size:18px;font-weight:600}
  .input{width:100%;border-radius:8px;border:1px solid var(--border);background:var(--surface);padding:14px;font-size:16px;color:var(--text)}
  .label{display:block;margin-bottom:6px;font-size:14px;font-weight:500;color:var(--dim)}
  .primary{border-radius:8px;border:2px solid var(--accent);background:var(--accent);padding:14px 16px;font-weight:700;color:var(--on-accent)}
  .ghost{border-radius:8px;border:1px solid var(--border);background:var(--surface);padding:14px 16px;font-weight:500;color:var(--text)}
  .card{border-radius:var(--radius);border:1px solid var(--border);background:var(--surface)}
  .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .between{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}

  /* Entrada con código */
  #login{max-width:380px;margin:0 auto;padding:72px 20px 40px;display:grid;gap:14px}
  .fw{display:inline-flex;align-items:center;justify-content:center;background:#fff;color:#0a0a0a;
      font-weight:800;letter-spacing:-1px;border-radius:3px;padding:2px 7px;font-size:15px}
  .rolebtn{flex:1;border-radius:8px;border:1px solid var(--border);background:var(--surface);
           padding:14px 8px;font-weight:600;color:var(--text)}
  .rolebtn.on{background:var(--accent);color:var(--on-accent);border-color:var(--accent);font-weight:800}

  /* Estructura: pestañas fijas en columna izquierda, como en Muse */
  main{margin:0 auto;display:flex;width:100%;max-width:1152px;align-items:flex-start;gap:12px;padding:0 12px 80px}
  aside{position:sticky;top:16px;width:72px;flex-shrink:0;align-self:flex-start;padding-top:12px}
  .tabbar{display:flex;flex-direction:column;gap:6px;border-radius:16px;border:1px solid var(--border);
          background:var(--surface);padding:6px}
  .tab{position:relative;display:flex;min-height:56px;flex-direction:column;align-items:center;justify-content:center;
       gap:4px;border:0;border-radius:12px;background:transparent;padding:8px 2px;font-size:10px;line-height:1;
       letter-spacing:-.02em;font-weight:600;color:var(--text)}
  .tab:hover{background:var(--surface-alt)}
  .tab.on{background:var(--accent);color:var(--on-accent);font-weight:800}
  .tab svg{width:22px;height:22px;opacity:.6}
  .tab.on svg{opacity:1}
  .badge{position:absolute;right:4px;top:4px;display:flex;height:20px;min-width:20px;align-items:center;
         justify-content:center;border-radius:999px;border:1px solid var(--border);background:var(--surface);
         padding:0 4px;font-size:11px;font-weight:700;color:var(--text)}
  .content{min-width:0;flex:1}
  header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:28px 0 20px}
  header h1{font-size:24px;font-weight:600;letter-spacing:-.02em}
  @media(min-width:640px){
    main{gap:24px;padding:0 24px 80px}
    aside{top:24px;width:176px;padding-top:4px}
    .tabbar{gap:8px;padding:8px}
    .tab{min-height:48px;flex-direction:row;justify-content:flex-start;gap:10px;padding:10px 12px;font-size:16px}
    .tab svg{width:20px;height:20px}
  }
  @media(min-width:1024px){aside{width:208px}}

  /* Finanzas: ventanitas separadas, a la par y con aire */
  .stats{margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .stat{border-radius:var(--radius);border:1px solid var(--border);background:var(--surface);padding:12px 16px}
  .stat .l{font-size:14px;font-weight:500}
  .stat .v{margin-top:4px;font-size:20px;font-weight:600;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums}
  .stat .s{margin-top:4px;font-size:12px;color:var(--dim)}
  .chartcard{margin-top:16px;padding:16px}
  .chartcard h3{padding:0 4px;font-size:14px;font-weight:500}
  .emptychart{margin-top:16px;display:flex;height:192px;align-items:center;justify-content:center;padding:0 16px;text-align:center}
  .expense{display:flex;align-items:center;gap:16px;padding:14px 0;font-size:14px;border-bottom:1px solid var(--border)}
  .iconbtn{display:flex;height:32px;width:32px;align-items:center;justify-content:center;border:0;border-radius:999px;background:transparent;color:var(--dim)}

  /* Resumen: pedidos por estado */
  .estados{margin-top:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  @media(min-width:640px){.estados{gap:12px}}
  .estado{border-radius:16px;border:2px solid var(--border);background:var(--surface);padding:14px 12px;color:var(--dim)}
  .estado.has{color:var(--text)}
  .estado.dashed{border-style:dashed}
  .estado.listo.has{background:var(--surface-alt)}
  .estado .n{margin-top:10px;font-size:36px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
  .estado .t{margin-top:8px;font-size:13px;font-weight:700;line-height:1.15}
  .estado .h{margin-top:2px;font-size:11px;color:var(--dim)}
  .orderrow{display:flex;width:100%;align-items:center;gap:12px;border:0;border-bottom:1px solid var(--border);
            background:transparent;padding:16px 0;text-align:left;color:var(--text)}
  .pill{display:flex;width:108px;flex-shrink:0;align-items:center;justify-content:center;gap:6px;border-radius:999px;
        border:2px solid var(--border);padding:6px 8px;font-size:12px;font-weight:700}
  .pill.listo{background:var(--surface-alt)}

  /* Tarjetas de pedido */
  .order{overflow:hidden;margin-bottom:16px}
  .order .head{display:flex;align-items:center;gap:16px;border-bottom:1px solid var(--border);padding:16px 20px}
  .order .mesa{font-size:20px;font-weight:600;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .order .status{font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:.04em;color:var(--dim)}
  .order .elapsed{font-size:24px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;text-align:right}
  .order .body{padding:16px 20px;display:grid;gap:14px}
  .itemline{display:flex;align-items:baseline;gap:8px}
  .itemline .q{font-size:14px;font-weight:600;color:var(--dim);font-variant-numeric:tabular-nums}
  .itemline .nm{flex:1;font-size:16px;font-weight:500}
  .mod{display:inline-flex;align-items:center;gap:8px;border-radius:8px;border:1px solid var(--border);
       background:var(--surface-alt);padding:8px 12px;font-size:14px;font-weight:500;margin:4px 4px 0 28px}
  .mod b{font-size:12px;letter-spacing:.03em}
  .order .foot{border-top:1px solid var(--border);padding:16px 20px}
  .ready-pulse{animation:pulse 1.6s ease-in-out infinite}
  @keyframes pulse{0%,100%{box-shadow:0 0 0 1px var(--text)}50%{box-shadow:0 0 0 4px var(--border)}}
  /* Tardado en cocina: amarillo a los 10, rojo a los 15 */
  .late-yellow{background:#facc15;color:#1c1917;border-color:#a16207}
  .late-yellow .status,.late-yellow .muted,.late-yellow .q{color:#44403c}
  .late-yellow .head,.late-yellow .foot{border-color:#a16207}
  .late-yellow .mod{background:#eab308;border-color:#a16207;color:#1c1917}
  .late-red{background:#dc2626;color:#fff;border-color:#7f1d1d}
  .late-red .status,.late-red .muted,.late-red .q{color:#ffe4e6}
  .late-red .head,.late-red .foot{border-color:#7f1d1d}
  .late-red .mod{background:#b91c1c;border-color:#7f1d1d;color:#fff}

  /* Nuevo pedido / menú */
  .dish{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--border)}
  .qty{display:flex;align-items:center;gap:10px}
  .qty button{width:36px;height:36px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font-size:18px}
  .quickmod{border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);
            padding:7px 12px;font-size:12px;font-weight:600}
  .quickmod.on{background:var(--accent);color:var(--on-accent)}

  /* Chat terracota */
  .chatpanel{border-radius:16px;border:1px solid var(--chat-border);background:var(--chat-bg);
             padding:20px 16px;color:var(--chat-text)}
  @media(min-width:640px){.chatpanel{padding:20px 24px}}
  .bubblewrap{display:flex;flex-direction:column;align-items:flex-end;margin-bottom:16px}
  .bubble{max-width:88%;border-radius:24px;border-bottom-right-radius:6px;background:var(--chat-bubble);
          padding:12px 16px;color:var(--chat-text)}
  @media(min-width:640px){.bubble{max-width:75%}}
  .bubble.pinned{border:2px solid #e8a07a;background:var(--chat-bubble-pinned)}
  .bubble .who{margin-bottom:4px;font-size:12px;font-weight:600}
  .bubble .txt{white-space:pre-wrap;font-size:16px;line-height:1.55}
  .bubble-meta{margin-top:6px;display:flex;gap:8px;align-items:center;font-size:12px;color:var(--chat-dim);font-variant-numeric:tabular-nums}
  .bubble-meta button{border:0;background:transparent;color:var(--chat-dim);font-weight:600;text-decoration:underline;text-underline-offset:4px;padding:2px}
  .chatinput{flex:1;min-width:0;resize:none;border-radius:24px;border:1px solid var(--chat-border);
             background:var(--chat-surface);padding:12px 16px;font-size:16px;line-height:1.55;color:var(--chat-text)}
  .chatinput::placeholder{color:var(--chat-dim)}
  .sendbtn{display:flex;height:48px;width:48px;flex-shrink:0;align-items:center;justify-content:center;
           border:0;border-radius:999px;background:var(--chat-bubble);color:var(--chat-text)}
  .chatsel{border-radius:8px;border:1px solid var(--chat-border);background:var(--chat-surface);
           padding:14px;font-size:16px;color:var(--chat-text)}

  /* Historial: solo ventanitas */
  .ventana{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;
           border-radius:var(--radius);border:1px solid var(--border);background:var(--surface);
           padding:20px;color:var(--text);text-align:left}
  .ventana .t{font-size:18px;font-weight:600}
  .bar{margin-left:28px;margin-top:6px;height:6px;overflow:hidden;border-radius:999px;background:var(--surface-alt)}
  .bar i{display:block;height:100%;border-radius:999px;background:var(--text)}
  .section{margin-top:40px}
  .linkbtn{border:0;background:transparent;color:var(--text);font-size:14px;font-weight:600;
           text-decoration:underline;text-underline-offset:4px;padding:4px 0}
</style>
</head>
<body>

<!-- Entrada -->
<div id="login">
  <div class="row" style="gap:10px"><span class="fw">FW</span><h1 style="font-size:24px;font-weight:600">Flow</h1></div>
  <p class="muted">Escribe el código del restaurante y elige tu rol.</p>
  <div><label class="label" for="code">Código del restaurante</label>
    <input class="input" id="code" inputmode="numeric" placeholder="Código"></div>
  <div><label class="label" for="name">Tu nombre</label>
    <input class="input" id="name" placeholder="Tu nombre"></div>
  <div class="row" role="group" aria-label="Tu rol">
    <button class="rolebtn" data-role="mesero">Mesero</button>
    <button class="rolebtn" data-role="cocina">Cocina</button>
    <button class="rolebtn" data-role="gerente">Gerente</button>
  </div>
  <button class="primary" id="enter">Entrar</button>
  <p class="muted small" id="loginError" role="alert"></p>
</div>

<!-- App -->
<div id="app" class="hidden">
<main>
  <aside id="sidebar"></aside>
  <div class="content">
    <header>
      <div class="row" style="gap:10px"><span class="fw">FW</span><h1>Flow</h1>
        <span class="muted" id="restName"></span></div>
      <div class="row" style="justify-content:flex-end" id="headerBtns"></div>
    </header>
    <div id="banner"></div>
    <div id="view"></div>
  </div>
</main>
</div>

<script>
const $=(id)=>document.getElementById(id);
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(c)=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const pct=(p)=>p==null?'—':p.toFixed(1)+'%';
let code=localStorage.getItem('flow_code')||'';
let role=localStorage.getItem('flow_role')||'';
let myName=localStorage.getItem('flow_name')||'';
let tab='finanzas';               // Abre en Finanzas, como en Muse
let state={menu:[],orders:[],expenses:[],messages:[],sales_today_cents:0,restaurant:''};
let cart={};                      // menu_id -> {qty, mods:[{kind,text}], note}
let showExpenseForm=false, showMenu=false, histOpen='', chatAudience='todos';
const MOD_LABEL={quitar:'SIN',agregar:'AGREGAR',cambiar:'CAMBIAR POR',nota:'NOTA'};
const QUICK_MODS=[{kind:'quitar',text:'nueces'},{kind:'quitar',text:'cebolla'},{kind:'quitar',text:'picante'},
  {kind:'agregar',text:'queso extra'},{kind:'nota',text:'poco picante'},{kind:'nota',text:'bien cocido'}];
const STATUS_LABEL={nuevo:'En cola',preparando:'Preparando',listo:'Listo',entregado:'Entregado',cancelado:'Cancelado'};
const CAT_LABEL={ingredientes:'Ingredientes',labor:'Labor',renta:'Renta',servicios:'Servicios',marketing:'Marketing',otros:'Otros'};
const AUD_LABEL={todos:'Todo el equipo',cocina:'Cocina',sala:'Sala'};
const ICONS={
  finanzas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
  resumen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  pedidos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  historial:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/></svg>',
  clock:'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  chef:'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><path d="M6 17h12"/></svg>',
  bell:'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  send:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  trash:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2m1 0-1 14H8L7 6"/></svg>',
};

async function api(path,opts={}){
  const r=await fetch(path,{...opts,headers:{'Content-Type':'application/json','x-flow-code':code,...(opts.headers||{})}});
  if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||r.status);
  return r.json();
}
async function refresh(){try{state=await api('/api/state');render();}catch(e){}}
const active=()=>state.orders.filter(o=>['nuevo','preparando','listo'].includes(o.status));
const elapsedSec=(o)=>Math.max(0,Math.floor((Date.now()-new Date(o.created_at))/1000));
const fmtDur=(s)=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return h>0?h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'):m+':'+String(x).padStart(2,'0');};
const clock=(iso)=>new Date(iso).toLocaleTimeString('es',{hour:'numeric',minute:'2-digit'});
function lateClass(o){const s=elapsedSec(o);
  if(o.status!=='nuevo'&&o.status!=='preparando')return'';
  return s>=900?'late-red':s>=600?'late-yellow':'';}

function finance(){
  const sales=state.sales_today_cents;
  const byCat={};let exp=0;
  for(const e of state.expenses){byCat[e.category]=(byCat[e.category]||0)+e.amount_cents;exp+=e.amount_cents;}
  return{sales,exp,byCat,
    fc:sales>0?(byCat.ingredientes||0)/sales*100:null,
    labor:sales>0?(byCat.labor||0)/sales*100:null};
}
function statsHtml(){
  const f=finance();
  const breakdown=Object.entries(f.byCat).filter(([,v])=>v>0)
    .map(([k,v])=>CAT_LABEL[k]+' '+money(v)).join(' · ');
  const cell=(l,v,s)=>`<div class="stat"><p class="l">${l}</p><p class="v">${v}</p>${s?`<p class="s">${esc(s)}</p>`:''}</div>`;
  return `<div class="stats">
    ${cell('Ventas del día',money(f.sales))}
    ${cell('Gastos del día',money(f.exp),breakdown||'Sin gastos anotados hoy')}
    ${cell('Food cost',pct(f.fc),'Ingredientes de hoy: '+money(f.byCat.ingredientes||0))}
    ${cell('Labor',pct(f.labor),'Personal de hoy: '+money(f.byCat.labor||0))}
  </div>`;
}
function chartsHtml(){
  const sold=state.orders.filter(o=>o.status!=='cancelado');
  if(!sold.length)return `<section class="section"><h2>Ventas del día</h2>
    <p class="muted small" style="margin-top:4px">Conforme entran pedidos, el dinero se suma aquí.</p>
    <div class="card emptychart"><p class="muted small">Todavía no hay ventas hoy. Cuando entre el primer pedido, aquí se ve la gráfica del día.</p></div></section>`;
  const hours={};for(const o of sold){const h=new Date(o.created_at).getHours();hours[h]=(hours[h]||0)+o.total_cents;}
  const hs=Object.keys(hours).map(Number).sort((a,b)=>a-b);
  const max=Math.max(...hs.map(h=>hours[h]),1),W=640,H=180,pad=28,bw=Math.min(56,(W-pad*2)/hs.length*.62);
  const x=i=>pad+(W-pad*2)*(hs.length===1?.5:i/(hs.length-1||1));
  const bars=hs.map((h,i)=>{const bh=(H-44)*hours[h]/max;
    return `<rect x="${x(i)-bw/2}" y="${H-24-bh}" width="${bw}" height="${bh}" rx="4" fill="#f5f5f5"/>
    <text x="${x(i)}" y="${H-6}" fill="#a8a8a8" font-size="11" text-anchor="middle">${h}:00</text>`;}).join('');
  let cum=0;const pts=hs.map((h,i)=>{cum+=hours[h];return[h,cum];});
  const cmax=Math.max(cum,1);
  const line=pts.map(([h,v],i)=>`${x(i)},${H-24-(H-44)*v/cmax}`).join(' ');
  const dots=pts.map(([h,v],i)=>`<circle cx="${x(i)}" cy="${H-24-(H-44)*v/cmax}" r="3.5" fill="#f5f5f5"/>
    <text x="${x(i)}" y="${H-6}" fill="#a8a8a8" font-size="11" text-anchor="middle">${h}:00</text>`).join('');
  const svg=(inner)=>`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;margin-top:8px" role="img">${inner}</svg>`;
  return `<section class="section"><h2>Ventas del día</h2>
    <p class="muted small" style="margin-top:4px">Conforme entran pedidos, el dinero se suma aquí.</p>
    <div class="card chartcard"><h3>Barras</h3>${svg(bars)}</div>
    <div class="card chartcard"><h3>Línea</h3>${svg(`<polyline points="${line}" fill="none" stroke="#f5f5f5" stroke-width="2.5" stroke-linejoin="round"/>`+dots)}</div>
  </section>`;
}
function finanzasHtml(){
  const exps=state.expenses;
  return `<section><h2>Ventas y costos del día</h2>${statsHtml()}</section>
  <section style="margin-top:20px">
    ${exps.length?`<div style="border-top:1px solid var(--border)">${exps.map(e=>`
      <div class="expense"><span style="flex:1;min-width:0">${CAT_LABEL[e.category]}${e.note?` <span class="muted">· ${esc(e.note)}</span>`:''}</span>
      <span class="tabular" style="font-weight:500">${money(e.amount_cents)}</span>
      <button class="iconbtn" aria-label="Borrar gasto" onclick="delExpense(${e.id})">${ICONS.trash}</button></div>`).join('')}</div>`:''}
    ${showExpenseForm?`<div style="margin-top:16px;display:grid;gap:16px" class="expform">
      <div><label class="label" for="expCat">Tipo de gasto</label>
        <select class="input" id="expCat">
          <option value="ingredientes">Ingredientes (food cost)</option>
          <option value="labor">Labor (personal)</option>
          <option value="renta">Renta</option><option value="servicios">Servicios</option>
          <option value="marketing">Marketing</option><option value="otros">Otros</option>
        </select></div>
      <div><label class="label" for="expAmt">Monto de hoy ($)</label>
        <input class="input" id="expAmt" inputmode="decimal" placeholder="0.00"></div>
      <div class="row"><button class="primary" style="flex:1" onclick="addExpense()">Guardar gasto</button>
      <button class="ghost" onclick="showExpenseForm=false;render()">Cerrar</button></div></div>`
    :`<button class="ghost" style="margin-top:16px" onclick="showExpenseForm=true;render()">${exps.length?'Anotar otro gasto':'Anotar gasto de hoy'}</button>`}
  </section>${chartsHtml()}`;
}
window.addExpense=async()=>{const amt=Math.round(parseFloat($('expAmt').value)*100);
  if(!(amt>0)){alert('Escribe un monto mayor que cero.');return;}
  await api('/api/expenses',{method:'POST',body:JSON.stringify({category:$('expCat').value,amount_cents:amt})});
  showExpenseForm=false;refresh();};
window.delExpense=async(id)=>{await api('/api/expenses/'+id,{method:'DELETE'});refresh();};

function estadosHtml(){
  const c={nuevo:0,preparando:0,listo:0};
  for(const o of active())c[o.status]++;
  const cell=(icon,n,t,h,cls)=>`<div class="estado ${cls} ${n>0?'has':''}">${icon}
    <p class="n">${n}</p><p class="t">${t}</p><p class="h">${h}</p></div>`;
  return `<div class="estados">
    ${cell(ICONS.clock,c.nuevo,'En cola','esperando','dashed')}
    ${cell(ICONS.chef,c.preparando,'Preparando','en cocina','')}
    ${cell(ICONS.bell,c.listo,'Listos','para entregar','listo')}</div>`;
}
function orderSummary(o){
  const items=o.items.map(i=>i.qty+'× '+i.name).join(', ');
  const mods=o.items.flatMap(i=>(i.mods||[]).map(m=>MOD_LABEL[m.kind]+' '+m.text)).join(' · ');
  return {items,mods};
}
function resumenHtml(){
  const act=active();
  const last=state.messages[state.messages.length-1];
  return `<div style="display:grid;gap:56px">
  <section><div class="between"><h2>Pedidos ahora</h2>
    <button class="linkbtn" onclick="goTab('pedidos')">Ver Pedidos</button></div>
    ${act.length?estadosHtml()+`<div style="margin-top:8px">${act.map(o=>{const s=orderSummary(o);return `
      <button class="orderrow" onclick="goTab('pedidos')">
        <span class="pill ${o.status==='listo'?'listo':''}">${STATUS_LABEL[o.status]}</span>
        <span style="flex:1;min-width:0"><span style="display:block;font-size:17px;font-weight:700">${esc(o.table)}</span>
        <span class="muted small" style="display:block">${esc(s.items)}</span>
        ${s.mods?`<span class="small" style="display:block;font-weight:500">${esc(s.mods)}</span>`:''}</span>
        <span class="muted tabular">${fmtDur(elapsedSec(o))}</span></button>`;}).join('')}</div>`
    :`<p class="muted small" style="margin-top:16px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:24px 0">Sin pedidos activos. Cuando entre uno, aquí se ve en cola, preparando y listo.</p>`}
  </section>
  <section><div class="between"><h2>Ventas y costos del día</h2>
    <button class="linkbtn" onclick="goTab('finanzas')">Ver Finanzas</button></div>${statsHtml()}</section>
  <section>${cambiosHtml()}<button class="linkbtn" style="margin-top:16px" onclick="goTab('historial')">Ver Historial</button></section>
  ${last?`<section><div class="between"><h2>Chat del equipo</h2>
    <button class="linkbtn" onclick="goTab('chat')">Ver Chat</button></div>
    <div style="margin-top:16px;border-radius:24px;border-bottom-right-radius:6px;background:var(--chat-bubble);padding:16px 20px;color:var(--chat-text)">
      <p style="font-weight:600">${esc(last.author)}</p>
      <p style="margin-top:4px;white-space:pre-wrap;line-height:1.55">${esc(last.text)}</p></div></section>`:''}
  </div>`;
}
function cambiosData(){
  const map=new Map();
  for(const o of state.orders.filter(o=>o.status!=='cancelado'))
    for(const i of o.items){
      for(const m of (i.mods||[])){const k=i.name+'|'+m.kind+'|'+m.text;
        const cur=map.get(k)||{item:i.name,kind:m.kind,text:m.text,count:0};cur.count+=i.qty;map.set(k,cur);}
      if(i.note){const k=i.name+'|nota|'+i.note;
        const cur=map.get(k)||{item:i.name,kind:'nota',text:i.note,count:0};cur.count+=i.qty;map.set(k,cur);}
    }
  return [...map.values()].sort((a,b)=>b.count-a.count);
}
function cambiosHtml(){
  const mods=cambiosData(),max=mods[0]?.count||1;
  return `<div class="between"><h2>Cambios más pedidos</h2>
    ${mods.length?`<p class="muted small tabular">${mods.reduce((s,m)=>s+m.count,0)} cambios hoy</p>`:''}</div>
  ${mods.length?`<ol style="margin-top:16px;display:grid;gap:16px;list-style:none">${mods.slice(0,8).map((m,i)=>`
    <li><div class="row" style="gap:8px"><span class="muted tabular" style="width:20px;font-weight:600">${i+1}</span>
      <span style="font-weight:600">${esc(m.item)}</span>
      <span style="border:1px solid var(--border);border-radius:4px;padding:2px 6px;font-size:12px;font-weight:700">${MOD_LABEL[m.kind]} ${esc(m.text)}</span>
      <span class="muted tabular" style="margin-left:auto">${m.count}×</span></div>
    <div class="bar"><i style="width:${Math.max(4,m.count/max*100)}%"></i></div></li>`).join('')}</ol>`
  :`<p class="muted small" style="margin-top:16px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:24px 0;text-align:center">Todavía no hay cambios pedidos hoy.</p>`}`;
}

function orderCard(o){
  const late=lateClass(o);
  const actions=o.status==='nuevo'?`<button class="primary" style="flex:1" onclick="setStatus(${o.id},'preparando')">Empezar a preparar</button>`
    :o.status==='preparando'?`<button class="primary" style="flex:1" onclick="setStatus(${o.id},'listo')">Marcar listo</button>`
    :o.status==='listo'?`<button class="primary" style="flex:1" onclick="setStatus(${o.id},'entregado')">Entregado</button>`:'';
  return `<article class="card order ${late} ${o.status==='listo'?'ready-pulse':''}">
    <div class="head"><div style="flex:1;min-width:0">
      <h3 class="mesa">${esc(o.table)}</h3>
      <p class="status">${STATUS_LABEL[o.status]}${o.waiter?' · '+esc(o.waiter):''}</p></div>
      <div><p class="elapsed">${fmtDur(elapsedSec(o))}</p>
      <p class="muted small" style="text-align:right;margin-top:4px">${clock(o.created_at)}</p></div></div>
    <div class="body">${o.items.map(i=>`<div><div class="itemline">
      <span class="q">${i.qty}×</span><p class="nm">${esc(i.name)}</p>
      <span class="muted small tabular">${money(i.price_cents*i.qty)}</span></div>
      ${(i.mods||[]).map(m=>`<span class="mod"><b>${MOD_LABEL[m.kind]}</b>${esc(m.text)}</span>`).join('')}
      ${i.note?`<span class="mod"><b>NOTA</b>${esc(i.note)}</span>`:''}</div>`).join('')}</div>
    <div class="foot"><div class="between" style="margin-bottom:12px">
      <span class="muted small">Total</span><span class="tabular" style="font-size:18px;font-weight:600">${money(o.total_cents)}</span></div>
      ${actions?`<div class="row">${actions}
        ${o.status!=='listo'?`<button class="ghost" onclick="if(confirm('¿Cancelar pedido?'))setStatus(${o.id},'cancelado')">Cancelar</button>`:''}</div>`:''}
    </div></article>`;
}
window.setStatus=async(id,status)=>{await api(`/api/orders/${id}/status`,{method:'POST',body:JSON.stringify({status})});refresh();};

function newOrderHtml(){
  return `<section class="card" style="padding:20px;margin-bottom:28px" id="nuevo-pedido">
    <h2>Nuevo pedido</h2>
    <div style="display:grid;gap:16px;margin-top:16px">
      <div><label class="label" for="table">Mesa</label>
        <input class="input" id="table" placeholder="Mesa 4" value="${esc(window._table||'')}"></div>
      <div>${state.menu.map(d=>{const c=cart[d.id]||{qty:0,mods:[]};return `
        <div class="dish"><span style="flex:1;min-width:0"><span style="font-weight:500">${esc(d.name)}</span>
          <span class="muted small tabular"> ${money(d.price_cents)}</span></span>
          <span class="qty"><button aria-label="Quitar uno" onclick="chg(${d.id},-1)">−</button>
          <span class="tabular" style="min-width:20px;text-align:center;font-weight:600">${c.qty}</span>
          <button aria-label="Agregar uno" onclick="chg(${d.id},1)">+</button></span></div>
        ${c.qty>0?`<div class="row" style="padding:8px 0 14px">${QUICK_MODS.map((m,mi)=>{
          const on=c.mods.some(x=>x.kind===m.kind&&x.text===m.text);
          return `<button class="quickmod ${on?'on':''}" onclick="toggleMod(${d.id},${mi})">${MOD_LABEL[m.kind]} ${esc(m.text)}</button>`;}).join('')}
          <input class="input" style="flex:1;min-width:160px;padding:10px 12px" placeholder="Otro cambio…"
            value="${esc(c.note||'')}" oninput="cartNote(${d.id},this.value)"></div>`:''}`;}).join('')}
      </div>
      <button class="primary" onclick="sendOrder()">Mandar a cocina</button>
    </div></section>`;
}
window.chg=(id,d)=>{window._table=$('table')?.value||'';
  cart[id]=cart[id]||{qty:0,mods:[],note:''};
  cart[id].qty=Math.max(0,cart[id].qty+d);render();};
window.toggleMod=(id,mi)=>{window._table=$('table')?.value||'';
  const m=QUICK_MODS[mi],c=cart[id];
  c.mods=c.mods.some(x=>x.kind===m.kind&&x.text===m.text)
    ?c.mods.filter(x=>!(x.kind===m.kind&&x.text===m.text)):[...c.mods,m];render();};
window.cartNote=(id,v)=>{cart[id].note=v;};
window.sendOrder=async()=>{
  const items=Object.entries(cart).filter(([,c])=>c.qty>0)
    .map(([id,c])=>({menu_id:Number(id),qty:c.qty,mods:c.mods,note:(c.note||'').trim()}));
  if(!items.length){alert('Elige al menos un plato.');return;}
  await api('/api/orders',{method:'POST',body:JSON.stringify({
    table:($('table').value.trim()||'Mesa'),waiter:myName,items})});
  cart={};window._table='';refresh();};

function menuHtml(){
  return `<section class="card" style="padding:20px;margin-bottom:28px" id="menu-precios">
    <div class="between"><h2>Menú</h2><p class="muted small">Platos y precios</p></div>
    <div style="margin-top:8px">${state.menu.map(d=>`
      <div class="dish"><span style="flex:1;min-width:0;font-weight:500">${esc(d.name)}</span>
        <input class="input tabular" id="price-${d.id}" inputmode="decimal" style="width:96px;padding:10px 12px"
          value="${(d.price_cents/100).toFixed(2)}" aria-label="Precio de ${esc(d.name)}">
        <button class="ghost" style="padding:10px 14px" onclick="savePrice(${d.id})">Guardar</button>
        <button class="iconbtn" aria-label="Quitar plato" onclick="if(confirm('¿Quitar ${esc(d.name)} del menú?'))removeDish(${d.id})">${ICONS.trash}</button>
      </div>`).join('')}</div>
    <div style="margin-top:16px;border-radius:var(--radius);border:1px solid var(--border);background:var(--surface-alt);padding:16px;display:grid;gap:12px">
      <p style="font-weight:600">Plato nuevo</p>
      <div><label class="label" for="newDish">Nombre</label><input class="input" id="newDish" placeholder="Plato nuevo"></div>
      <div><label class="label" for="newPrice">Precio ($)</label><input class="input" id="newPrice" inputmode="decimal" placeholder="0.00"></div>
      <button class="primary" onclick="addDish()">Agregar al menú</button>
    </div></section>`;
}
window.addDish=async()=>{const name=$('newDish').value.trim();
  const price=Math.round(parseFloat($('newPrice').value)*100);
  if(!name||!(price>=0)){alert('Escribe plato y precio.');return;}
  await api('/api/menu',{method:'POST',body:JSON.stringify({name,price_cents:price})});refresh();};
window.savePrice=async(id)=>{const price=Math.round(parseFloat($('price-'+id).value)*100);
  if(!(price>=0)){alert('Precio inválido.');return;}
  await api('/api/menu/'+id,{method:'PUT',body:JSON.stringify({price_cents:price})});refresh();};
window.removeDish=async(id)=>{await api('/api/menu/'+id,{method:'DELETE'});refresh();};

function pedidosHtml(){
  const act=active();
  return `${role!=='cocina'?newOrderHtml():''}
  ${showMenu&&role==='gerente'?menuHtml():''}
  <section><div class="between"><h2>Pedidos ahora</h2>
    <p class="muted small tabular">${act.length} activos</p></div>
    <div style="margin-top:16px">${act.length?act.map(orderCard).join('')
      :`<p class="muted small" style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:24px 0;text-align:center">Sin pedidos activos.</p>`}
    </div></section>`;
}

function chatHtml(){
  const msgs=state.messages.filter(m=>chatAudience==='todos'||m.audience===chatAudience||m.audience==='todos');
  return `<div class="chatpanel"><section>
    <div class="between"><h2>Chat del equipo</h2>
      <p class="small tabular" style="color:var(--chat-dim)">${state.messages.length} mensajes</p></div>
    <div class="row" style="margin-top:20px">
      <select class="chatsel" aria-label="Para quién" onchange="chatAudience=this.value;render()">
        ${Object.entries(AUD_LABEL).map(([k,v])=>`<option value="${k}" ${chatAudience===k?'selected':''}>${v}</option>`).join('')}
      </select></div>
    ${msgs.length?`<div style="margin-top:32px">${msgs.map(m=>`
      <div class="bubblewrap"><div class="bubble ${m.pinned?'pinned':''}">
        <p class="who">${m.pinned?'📌 ':''}${esc(m.author)} · ${AUD_LABEL[m.audience]||''}</p>
        <p class="txt">${esc(m.text)}</p></div>
        <div class="bubble-meta"><span>${clock(m.created_at)}</span>
        <button onclick="pinMsg(${m.id})">${m.pinned?'Quitar destacado':'Destacar'}</button></div>
      </div>`).join('')}</div>`
    :`<div style="padding:40px 0;text-align:center"><p style="font-weight:600">Sin mensajes todavía</p>
      <p class="small" style="margin:8px auto 0;max-width:384px;line-height:1.55;color:var(--chat-dim)">Escribe el primer aviso para todo el equipo, cocina o sala.</p></div>`}
    <div style="position:sticky;bottom:0;margin-top:32px;border-top:1px solid var(--chat-border);background:var(--chat-bg);padding-top:12px">
      <div class="row" style="align-items:flex-end">
        <textarea class="chatinput" id="chatText" rows="1" placeholder="Escribe un mensaje…"
          onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendMsg();}"></textarea>
        <button class="sendbtn" aria-label="Enviar" onclick="sendMsg()">${ICONS.send}</button>
      </div>
      <p class="small tabular" style="margin-top:8px;text-align:right;color:var(--chat-dim)">Para: ${AUD_LABEL[chatAudience]}</p>
    </div></section></div>`;
}
window.sendMsg=async()=>{const text=$('chatText').value.trim();if(!text)return;
  await api('/api/messages',{method:'POST',body:JSON.stringify({
    text,author:myName||(role==='cocina'?'Cocina':role==='mesero'?'Mesero':'Gerente'),audience:chatAudience})});
  refresh();};
window.pinMsg=async(id)=>{await api(`/api/messages/${id}/pin`,{method:'POST',body:'{}'});refresh();};

function historialHtml(){
  const sold=state.orders.filter(o=>o.status==='entregado');
  const byTable=new Map();
  for(const o of sold){const k=o.table.trim()||'Sin mesa';
    byTable.set(k,[...(byTable.get(k)||[]),o]);}
  const tables=[...byTable.entries()].map(([label,orders])=>{
    const items=new Map();
    for(const o of orders)for(const i of o.items)items.set(i.name,(items.get(i.name)||0)+i.qty);
    return{label,total:orders.reduce((s,o)=>s+o.total_cents,0),
      items:[...items.entries()].sort((a,b)=>b[1]-a[1])};
  }).sort((a,b)=>(parseInt(a.label.match(/\d+/)?.[0]||1e9)-parseInt(b.label.match(/\d+/)?.[0]||1e9))||a.label.localeCompare(b.label,'es'));
  const vent=(id,t,sub,body)=>`<div style="margin-bottom:16px">
    <button class="ventana" aria-expanded="${histOpen===id}" onclick="histOpen=histOpen==='${id}'?'':'${id}';render()">
      <span><span class="t">${t}</span><span class="muted small" style="display:block;margin-top:4px">${sub}</span></span>
      <span class="muted" style="font-size:20px">${histOpen===id?'⌃':'⌄'}</span></button>
    ${histOpen===id?`<div class="card" style="margin-top:12px;padding:20px">${body}</div>`:''}</div>`;
  return vent('pedidos','Pedidos',
      sold.length?money(sold.reduce((s,o)=>s+o.total_cents,0))+' vendidos hoy':'Sin ventas entregadas hoy',
      tables.length?tables.map(t=>`<div style="padding:14px 0;border-bottom:1px solid var(--border)">
        <div class="between"><span style="font-size:17px;font-weight:700">${esc(t.label)}</span>
        <span class="tabular" style="font-weight:600">${money(t.total)}</span></div>
        <p class="muted small" style="margin-top:4px">${t.items.map(([n,q])=>q+'× '+esc(n)).join(', ')}</p></div>`).join('')
      :`<p class="muted small" style="text-align:center;padding:12px 0">Cuando se entregue un pedido, aquí se ve por mesa.</p>`)
    +vent('cambios','Cambios más pedidos','Lo que más pide la gente hoy',cambiosHtml());
}

const TABS=[['finanzas','Finanzas'],['resumen','Resumen'],['pedidos','Pedidos'],['chat','Chat'],['historial','Historial']];
window.goTab=(t)=>{tab=t;render();window.scrollTo({top:0});};
function render(){
  $('restName').textContent=state.restaurant||'';
  const act=active().length;
  // Gerente: columna izquierda completa. Mesero/cocina: su vista enfocada,
  // con el mismo diseño (como los modos de aparato en Muse).
  if(role==='gerente'){
    $('sidebar').innerHTML=`<div class="tabbar" role="tablist" aria-label="Secciones de Flow">
      ${TABS.map(([id,l])=>`<button class="tab ${tab===id?'on':''}" role="tab" aria-selected="${tab===id}" onclick="goTab('${id}')">
        ${ICONS[id]}<span>${l}</span>${id==='pedidos'&&act?`<span class="badge">${act}</span>`:''}</button>`).join('')}
    </div>`;
    $('headerBtns').innerHTML=`
      <button class="ghost" onclick="showMenu=!showMenu;if(showMenu)tab='pedidos';render()">Menú</button>
      <button class="primary" onclick="tab='pedidos';render();document.getElementById('nuevo-pedido')?.scrollIntoView({behavior:'smooth'})">＋ Nuevo pedido</button>
      <button class="ghost" onclick="logout()">Salir</button>`;
    $('view').innerHTML=tab==='finanzas'?finanzasHtml()
      :tab==='resumen'?resumenHtml()
      :tab==='pedidos'?pedidosHtml()
      :tab==='chat'?chatHtml():historialHtml();
  }else if(role==='mesero'){
    $('sidebar').innerHTML=`<div class="tabbar">
      <button class="tab ${tab!=='chat'?'on':''}" onclick="goTab('pedidos')">${ICONS.pedidos}<span>Pedidos</span>${act?`<span class="badge">${act}</span>`:''}</button>
      <button class="tab ${tab==='chat'?'on':''}" onclick="goTab('chat')">${ICONS.chat}<span>Chat</span></button></div>`;
    $('headerBtns').innerHTML=`<span class="muted small">Mesero${myName?' · '+esc(myName):''}</span>
      <button class="ghost" onclick="logout()">Salir</button>`;
    const ready=state.orders.filter(o=>o.status==='listo');
    $('view').innerHTML=tab==='chat'?chatHtml()
      :newOrderHtml()+`<section><h2>Listos para llevar</h2><div style="margin-top:16px">
        ${ready.length?ready.map(orderCard).join('')
        :`<p class="muted small" style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:24px 0;text-align:center">Nada listo todavía.</p>`}
        </div></section>`;
  }else{ // cocina: pedidos en grande + chat
    $('sidebar').innerHTML=`<div class="tabbar">
      <button class="tab ${tab!=='chat'?'on':''}" onclick="goTab('pedidos')">${ICONS.pedidos}<span>Pedidos</span>${act?`<span class="badge">${act}</span>`:''}</button>
      <button class="tab ${tab==='chat'?'on':''}" onclick="goTab('chat')">${ICONS.chat}<span>Chat</span></button></div>`;
    $('headerBtns').innerHTML=`<span class="muted small">Cocina</span>
      <button class="ghost" onclick="logout()">Salir</button>`;
    $('view').innerHTML=tab==='chat'?chatHtml():pedidosHtml();
  }
  const ready=state.orders.filter(o=>o.status==='listo');
  $('banner').innerHTML=(role!=='cocina'&&ready.length)
    ?`<div class="card" style="border-width:2px;padding:16px 20px;margin-bottom:20px;display:flex;gap:16px;align-items:center">
       ${ICONS.bell}<p style="flex:1;font-weight:600">${esc(ready.map(o=>o.table).join(', '))} está listo.</p></div>`:'';
}
window.logout=()=>{localStorage.removeItem('flow_role');location.reload();};

document.querySelectorAll('#login [data-role]').forEach(b=>{
  b.onclick=()=>{role=b.dataset.role;
    document.querySelectorAll('#login [data-role]').forEach(x=>x.classList.toggle('on',x===b));};
  if(b.dataset.role===role)b.classList.add('on');
});
if(code)$('code').value=code;
if(myName)$('name').value=myName;
let es=null;
function start(){
  $('login').classList.add('hidden');$('app').classList.remove('hidden');
  tab=role==='gerente'?'finanzas':'pedidos';
  refresh();
  if(es)es.close();
  es=new EventSource('/api/events?code='+encodeURIComponent(code));
  es.onmessage=()=>refresh();                    // en vivo, sin refrescar
  setInterval(()=>{if(!$('app').classList.contains('hidden'))render();},15000); // colores por tiempo
}
$('enter').onclick=async()=>{
  code=$('code').value.trim();myName=$('name').value.trim();
  if(!role){$('loginError').textContent='Elige tu rol.';return;}
  try{await api('/api/state');
    localStorage.setItem('flow_code',code);
    localStorage.setItem('flow_role',role);
    localStorage.setItem('flow_name',myName);
    start();
  }catch(e){$('loginError').textContent='Código incorrecto.';}
};
</script>
</body>
</html>
