// Flow independiente — servidor Node sin dependencias.
// Datos en data.json (se crea solo). Puerto: process.env.PORT || 3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Código de acceso por restaurante. Cámbialo con la variable FLOW_CODE.
const RESTAURANT = {
  name: process.env.FLOW_RESTAURANT || 'Shy Bird',
  code: process.env.FLOW_CODE || '4762',
};

const SEED_MENU = [
  { name: 'Smash Burger', price_cents: 1800 },
  { name: 'Fries', price_cents: 700 },
  { name: 'Ensalada', price_cents: 1750 },
  { name: 'Caesar Wrap', price_cents: 2500 },
  { name: 'Steak', price_cents: 2600 },
  { name: 'Crème brûlée', price_cents: 1600 },
  { name: 'Brownie', price_cents: 2200 },
];

let db;
function loadDb() {
  try {
    db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    db = { menu: SEED_MENU.map((m, i) => ({ id: i + 1, ...m })), orders: [], expenses: [], messages: [], nextMenuId: SEED_MENU.length + 1, nextOrderId: 1, nextExpenseId: 1, nextMessageId: 1 };
    saveDb();
  }
}
function saveDb() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}
loadDb();
// Migración suave: bases viejas sin chat/gastos siguen funcionando.
db.expenses = db.expenses || [];
db.messages = db.messages || [];
db.nextExpenseId = db.nextExpenseId || (db.expenses.reduce((m, e) => Math.max(m, e.id), 0) + 1);
db.nextMessageId = db.nextMessageId || (db.messages.reduce((m, e) => Math.max(m, e.id), 0) + 1);

// --- SSE: avisar a todas las pantallas cuando algo cambia ---
const clients = new Set();
function broadcast() {
  for (const res of clients) res.write('data: cambio\n\n');
}

// --- KPI de Google Sheets (Apps Script en la hoja) ---
const KPI_TOKEN = 'dc2fe130d5ab18e8f78b09fa';
let kpiCache = { at: 0, data: null };
async function kpiFetch() {
  if (!db.kpiUrl) return null;
  if (Date.now() - kpiCache.at < 30000) return kpiCache.data;
  try {
    const r = await fetch(db.kpiUrl + (db.kpiUrl.includes('?') ? '&' : '?') + 'token=' + KPI_TOKEN);
    const data = await r.json();
    kpiCache = { at: Date.now(), data };
    return data;
  } catch { return kpiCache.data; }
}
function kpiPushSales() {
  if (!db.kpiUrl) return;
  const today = new Date().toISOString().slice(0, 10);
  const sales_cents = db.orders.filter((o) => o.sale_date === today && o.status !== 'cancelado')
    .reduce((sum, o) => sum + o.total_cents, 0);
  fetch(db.kpiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: KPI_TOKEN, date: today, sales_cents }) })
    .then(() => { kpiCache.at = 0; }).catch(() => {});
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); }
    });
  });
}
function authorized(req, url) {
  const code = req.headers['x-flow-code'] || url.searchParams.get('code');
  return code === RESTAURANT.code;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;

  // Página principal
  if (p === '/' || p === '/index.html') {
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    return res.end(fs.readFileSync(path.join(PUBLIC_DIR, 'index.html')));
  }

  if (!p.startsWith('/api/')) { res.writeHead(404); return res.end('No encontrado'); }
  if (!authorized(req, url)) return sendJson(res, 401, { error: 'Código incorrecto' });

  // Estado completo (menú + pedidos de hoy)
  if (p === '/api/state' && req.method === 'GET') {
    const today = new Date().toISOString().slice(0, 10);
    const orders = db.orders.filter((o) => o.sale_date === today);
    const sales_today_cents = orders
      .filter((o) => o.status !== 'cancelado')
      .reduce((s, o) => s + o.total_cents, 0);
    const expenses = db.expenses.filter((e) => e.expense_date === today);
    const kpi = await kpiFetch();
    return sendJson(res, 200, { restaurant: db.restaurantName || RESTAURANT.name, menu: db.menu, orders, sales_today_cents, expenses, messages: db.messages.slice(-100), kpi, kpiConnected: !!db.kpiUrl });
  }

  // Cambiar el nombre del restaurante (gerente, desde Flow)
  if (p === '/api/restaurant' && req.method === 'POST') {
    const body = await readBody(req);
    const name = String(body.name || '').trim().slice(0, 60);
    if (!name) return sendJson(res, 400, { error: 'Falta el nombre' });
    db.restaurantName = name;
    saveDb(); broadcast();
    return sendJson(res, 200, { restaurant: db.restaurantName });
  }

  // Conectar la hoja KPI (gerente pega el enlace del Apps Script)
  if (p === '/api/kpi-url' && req.method === 'POST') {
    const body = await readBody(req);
    const url = String(body.url || '').trim();
    if (!url.startsWith('https://script.google.com/')) return sendJson(res, 400, { error: 'Enlace no válido' });
    db.kpiUrl = url; kpiCache = { at: 0, data: null };
    saveDb(); broadcast(); kpiPushSales();
    return sendJson(res, 200, { ok: true });
  }

  // En vivo (SSE)
  if (p === '/api/events' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write('data: conectado\n\n');
    clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => { clearInterval(ping); clients.delete(res); });
    return;
  }

  // Crear pedido (mesero)
  if (p === '/api/orders' && req.method === 'POST') {
    const body = await readBody(req);
    const items = (body.items || [])
      .map((it) => {
        const dish = db.menu.find((m) => m.id === it.menu_id);
        if (!dish) return null;
        const mods = Array.isArray(it.mods) ? it.mods.filter((m) => m && m.text).map((m) => ({ kind: ['quitar','agregar','cambiar','nota'].includes(m.kind) ? m.kind : 'nota', text: String(m.text).slice(0, 80) })) : [];
        return { name: dish.name, price_cents: dish.price_cents, qty: Math.max(1, it.qty || 1), note: it.note || '', mods };
      })
      .filter(Boolean);
    if (!items.length) return sendJson(res, 400, { error: 'Pedido sin platos' });
    const order = {
      id: db.nextOrderId++,
      table: String(body.table || 'Mesa'),
      waiter: String(body.waiter || ''),
      items,
      total_cents: items.reduce((s, i) => s + i.price_cents * i.qty, 0),
      status: 'nuevo',
      created_at: new Date().toISOString(),
      sale_date: new Date().toISOString().slice(0, 10),
    };
    db.orders.push(order);
    saveDb(); broadcast(); kpiPushSales();
    return sendJson(res, 201, order);
  }

  // Cambiar estado (cocina / mesero)
  const statusMatch = p.match(/^\/api\/orders\/(\d+)\/status$/);
  if (statusMatch && req.method === 'POST') {
    const body = await readBody(req);
    const order = db.orders.find((o) => o.id === Number(statusMatch[1]));
    if (!order) return sendJson(res, 404, { error: 'Pedido no encontrado' });
    if (!['nuevo', 'preparando', 'listo', 'entregado', 'cancelado'].includes(body.status))
      return sendJson(res, 400, { error: 'Estado inválido' });
    order.status = body.status;
    saveDb(); broadcast(); kpiPushSales();
    return sendJson(res, 200, order);
  }

  // Menú (gerente): agregar / cambiar precio / quitar
  if (p === '/api/menu' && req.method === 'POST') {
    const body = await readBody(req);
    if (!body.name || !(body.price_cents >= 0)) return sendJson(res, 400, { error: 'Falta plato o precio' });
    const dish = { id: db.nextMenuId++, name: String(body.name), price_cents: Math.round(body.price_cents) };
    db.menu.push(dish);
    saveDb(); broadcast();
    return sendJson(res, 201, dish);
  }
  const menuMatch = p.match(/^\/api\/menu\/(\d+)$/);
  if (menuMatch && req.method === 'PUT') {
    const body = await readBody(req);
    const dish = db.menu.find((m) => m.id === Number(menuMatch[1]));
    if (!dish) return sendJson(res, 404, { error: 'Plato no encontrado' });
    if (body.name) dish.name = String(body.name);
    if (body.price_cents >= 0) dish.price_cents = Math.round(body.price_cents);
    saveDb(); broadcast();
    return sendJson(res, 200, dish);
  }
  if (menuMatch && req.method === 'DELETE') {
    db.menu = db.menu.filter((m) => m.id !== Number(menuMatch[1]));
    saveDb(); broadcast();
    return sendJson(res, 200, { ok: true });
  }

  // Gastos del día (Finanzas: food cost = ingredientes, labor = personal)
  if (p === '/api/expenses' && req.method === 'POST') {
    const body = await readBody(req);
    const cats = ['ingredientes', 'labor', 'renta', 'servicios', 'marketing', 'otros'];
    if (!cats.includes(body.category) || !(body.amount_cents > 0)) return sendJson(res, 400, { error: 'Gasto inválido' });
    const expense = { id: db.nextExpenseId++, category: body.category, amount_cents: Math.round(body.amount_cents), note: String(body.note || '').slice(0, 80), expense_date: new Date().toISOString().slice(0, 10), created_at: new Date().toISOString() };
    db.expenses.push(expense); saveDb(); broadcast();
    return sendJson(res, 201, expense);
  }
  const expMatch = p.match(/^\/api\/expenses\/(\d+)$/);
  if (expMatch && req.method === 'DELETE') {
    db.expenses = db.expenses.filter((e) => e.id !== Number(expMatch[1]));
    saveDb(); broadcast();
    return sendJson(res, 200, { ok: true });
  }

  // Chat del equipo
  if (p === '/api/messages' && req.method === 'POST') {
    const body = await readBody(req);
    const text = String(body.text || '').trim().slice(0, 1000);
    if (!text) return sendJson(res, 400, { error: 'Mensaje vacío' });
    const msg = { id: db.nextMessageId++, text, author: String(body.author || 'Equipo').slice(0, 40), audience: ['todos', 'cocina', 'sala'].includes(body.audience) ? body.audience : 'todos', pinned: !!body.pinned, created_at: new Date().toISOString() };
    db.messages.push(msg); saveDb(); broadcast();
    return sendJson(res, 201, msg);
  }
  const pinMatch = p.match(/^\/api\/messages\/(\d+)\/pin$/);
  if (pinMatch && req.method === 'POST') {
    const msg = db.messages.find((m) => m.id === Number(pinMatch[1]));
    if (!msg) return sendJson(res, 404, { error: 'Mensaje no encontrado' });
    msg.pinned = !msg.pinned; saveDb(); broadcast();
    return sendJson(res, 200, msg);
  }

  return sendJson(res, 404, { error: 'Ruta no encontrada' });
});

server.listen(PORT, () => {
  console.log(`Flow corriendo en http://localhost:${PORT}  (restaurante: ${RESTAURANT.name}, código: ${RESTAURANT.code})`);
});
