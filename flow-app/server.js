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
    db = { menu: SEED_MENU.map((m, i) => ({ id: i + 1, ...m })), orders: [], nextMenuId: SEED_MENU.length + 1, nextOrderId: 1 };
    saveDb();
  }
}
function saveDb() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}
loadDb();

// --- SSE: avisar a todas las pantallas cuando algo cambia ---
const clients = new Set();
function broadcast() {
  for (const res of clients) res.write('data: cambio\n\n');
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
    return sendJson(res, 200, { restaurant: RESTAURANT.name, menu: db.menu, orders, sales_today_cents });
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
        return { name: dish.name, price_cents: dish.price_cents, qty: Math.max(1, it.qty || 1), note: it.note || '' };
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
    saveDb(); broadcast();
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
    saveDb(); broadcast();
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

  return sendJson(res, 404, { error: 'Ruta no encontrada' });
});

server.listen(PORT, () => {
  console.log(`Flow corriendo en http://localhost:${PORT}  (restaurante: ${RESTAURANT.name}, código: ${RESTAURANT.code})`);
});
