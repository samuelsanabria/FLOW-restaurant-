# Flow independiente

App web de pedidos para un restaurante real: los meseros mandan pedidos desde
su teléfono y cocina los ve en pantalla en vivo. No depende de Muse.

## Cómo funciona

- Cada persona abre el enlace, escribe el **código del restaurante** y elige
  su rol: **Mesero**, **Cocina** o **Gerente**.
- **Mesero:** elige mesa y platos del menú con precios, toca «Mandar a cocina»,
  y ve los pedidos listos para llevar.
- **Cocina:** pedidos en grande, nuevo → preparando → listo. El pedido se pone
  **amarillo a los 10 minutos** y **rojo a los 15**.
- **Gerente:** ventas del día y la ventanita del menú para agregar platos,
  cambiar precios y quitar platos a mano.
- Todo se actualiza en vivo (sin refrescar) en todos los aparatos.

Menú inicial: Smash Burger $18, Fries $7, Ensalada $17.50, Caesar Wrap $25,
Steak $26, Crème brûlée $16, Brownie $22.

## Correrlo en tu computadora (prueba local)

Requiere Node 18 o más nuevo. Sin instalar nada más (cero dependencias).

```bash
cd flow-app
node server.js
```

Abre http://localhost:3000 — código por defecto: `4762`.

Para cambiar nombre y código del restaurante:

```bash
FLOW_RESTAURANT="Shy Bird" FLOW_CODE=9876 node server.js
```

Los pedidos y el menú se guardan en `data.json` junto al servidor.

## Publicarlo para tener el enlace público

Hoy **no hay enlace público** porque todavía no hay una cuenta de hosting
conectada. Para tenerlo, Samuel necesita crear (o autorizar) una cuenta
gratuita en un servicio de hosting para Node. Opciones sencillas:

### Opción A: Render (gratis para empezar)
1. Crear cuenta en https://render.com (puede entrar con Google o GitHub).
2. Subir esta carpeta `flow-app` a un repositorio de GitHub, o usar
   «New → Web Service» y conectar el repo.
3. Configuración: Build Command: *(vacío)* · Start Command: `node server.js`.
4. Variables de entorno: `FLOW_CODE` con el código del restaurante y
   `FLOW_RESTAURANT` con el nombre.
5. Render entrega un enlace tipo `https://flow-app.onrender.com`. Ese es el
   enlace que se comparte con meseros y cocina; cada quien lo guarda en la
   pantalla de inicio del teléfono y se ve como app.

Nota: en el plan gratis de Render el disco no es permanente; si el servicio
se reinicia, `data.json` puede volver al menú inicial y perder los pedidos
del día. Para uso diario real conviene el plan pago más barato de Render
(con disco persistente) o una base de datos en la nube.

### Opción B: Railway
1. Crear cuenta en https://railway.app.
2. «New Project → Deploy from GitHub repo» con esta carpeta.
3. Railway detecta Node y corre `npm start`. Agregar `FLOW_CODE` y
   `FLOW_RESTAURANT` en Variables, y generar el dominio público en Settings.

### Después de publicar
- Compartir el enlace + código con el equipo.
- En cocina: abrir el enlace en una tablet/pantalla, rol **Cocina**, y dejarla
  encendida.
- Cada mesero: abrir el enlace en su teléfono, rol **Mesero**, su nombre, y
  guardarlo en la pantalla de inicio.

## Qué falta exactamente

1. Que Samuel cree/autorice la cuenta de hosting (Render o Railway) — eso
   tiene que hacerlo él con su correo.
2. Subir esta carpeta y desplegar (pasos arriba; Idris puede guiarlo).
3. Decidir el código del restaurante (hoy es `4762`).

Sin la cuenta de hosting no se puede generar el enlace público; no hay
ningún enlace inventado.
