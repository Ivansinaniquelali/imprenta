# Sistema Web para Imprenta (INF-133)

Frontend: React + Vite + axios + Chart.js
Backend: Node + Express + MySQL
Autor: Siñani Quelali Ivan

## 1. Como correrlo en tu PC

Necesitas Node 18+ y MySQL (XAMPP o MySQL Workbench).

1. Crear la base: abrir MySQL y ejecutar el archivo `backend/schema.sql`
2. Backend:
   - `cd backend`
   - copiar `.env.example` a `.env` y poner tu usuario y clave de MySQL
   - `npm install`
   - `npm start`  (queda en http://localhost:3000)
3. Frontend (otra terminal):
   - `cd frontend`
   - copiar `.env.example` a `.env`
   - `npm install`
   - `npm run dev`  (queda en http://localhost:5173)
4. Swagger: http://localhost:3000/api-docs

El PRIMER usuario que se registra es admin. Los demas son operarios.

## 2. Los 17 puntos (donde esta cada uno)

| # | Punto | Donde esta | Como explicarlo simple |
|---|-------|-----------|------------------------|
| 1 | Objetivo definido | Este README y el PDF de inicio | Controlar pedidos de una imprenta: cliente, presupuesto, entrega y estado |
| 2 | Menu | `frontend/src/componentes/Menu.jsx` | Botones arriba; el menu recibe el usuario por props y el log solo sale si es admin |
| 3 | CRUD con eliminacion logica | `backend/src/routes/clientes.js` y `pedidos.js` | Eliminar NO borra la fila: pone `activo = 0` y las consultas solo traen `activo = 1` |
| 4 | Frontend React | carpeta `frontend` | Usa useState, useEffect, props, eventos y axios (los temas del curso) |
| 5 | Backend NodeJS | carpeta `backend` | Express con rutas separadas por tema y MySQL |
| 6 | Validaciones | front: cada componente; back: express-validator | Se valida en los dos lados: el front avisa rapido y el back no confia en el front |
| 7 | Reporte PDF | `backend/src/routes/reportes.js` (`/pedidos.pdf`) | Con la libreria pdfkit se dibuja una tabla; boton "Ver reporte PDF" en Pedidos |
| 8 | Grafico estadistico | `frontend/src/componentes/Estadisticas.jsx` | El back cuenta pedidos por estado y suma montos; el front los dibuja con Chart.js |
| 9 | Clave debil/intermedio/fuerte y encriptada | `backend/src/clave.js`, `FuerzaClave.jsx`, bcrypt en `auth.js` | Se suman puntos: 8+ letras, mayuscula y minuscula, numero, simbolo. Con 2 o menos es debil y se rechaza. Se guarda el hash con bcrypt, nunca la clave real |
| 10 | Login, permisos y CAPTCHA | `auth.js`, `middleware/auth.js`, `captcha.js` | Login da un token JWT. Hay 2 roles: admin (todo) y operario (no elimina ni ve el log). El captcha es una suma que el servidor guarda y sirve una sola vez |
| 11 | 3 intentos y bloqueo | `auth.js` (columnas `intentos` y `bloqueado_hasta`) | Cada fallo suma 1; al llegar a 3 se bloquea 5 minutos; pasado el tiempo puede entrar de nuevo |
| 12 | Olvide mi clave | `/auth/olvide` y `/auth/recuperar` | Se genera un codigo que dura 15 minutos y con el se cambia la clave. En demo el codigo sale en pantalla; en un sistema real se enviaria por correo (nodemailer) |
| 13 | Log de acceso | tabla `log_acceso`, `Log.jsx` | Se guarda usuario, ip, evento (ingreso, salida, fallo), navegador y fecha/hora automaticamente |
| 14 | Funciona en celular | `index.css` y la etiqueta viewport | Las tablas hacen scroll lateral y el menu se apila con media query |
| 15 | Swagger | `backend/src/swagger.js`, ruta `/api-docs` | Pagina que lista cada ruta y permite probarla; para las rutas con candado se pega el token con "Authorize" |
| 16 | GitHub + Telegram | LO HACES TU (ver abajo) | |
| 17 | Sitio gratuito | LO HACES TU (ver abajo) | |

## 3. Lo que debes hacer tu fuera de aqui

### Punto 16: GitHub
1. Crear cuenta en github.com y un repositorio nuevo llamado `imprenta`
2. En la carpeta del proyecto:
   - `git init`
   - `git add .`
   - `git commit -m "proyecto imprenta"`
   - `git branch -M main`
   - `git remote add origin URL_DE_TU_REPO`
   - `git push -u origin main`
3. El representante del grupo manda el link al Inbox del Telegram del docente, junto con el link del punto 17

El archivo `.gitignore` ya evita subir `node_modules` y `.env` (tus claves no se suben).

### Punto 17: publicar gratis
Hay que publicar 3 cosas. Los planes gratis cambian, revisa que sigan vigentes.

1. Base de datos MySQL en la nube: Aiven, TiDB Cloud, Railway o similar. Crear la base y ejecutar `schema.sql` (en algunos hay que quitar la linea `CREATE DATABASE` y `USE`)
2. Backend (Render o Railway):
   - conectar el repo de GitHub, carpeta raiz `backend`
   - build: `npm install`  start: `npm start`
   - variables de entorno: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true` (si la base lo pide), `JWT_SECRET` (algo largo), `FRONT_URL` (el link del frontend), `MODO_DEMO=true`
3. Frontend (Vercel o Netlify):
   - conectar el repo, carpeta raiz `frontend`
   - build: `npm run build`  salida: `dist`
   - variable `VITE_API_URL` = link del backend terminado en `/api` (ej `https://mi-backend.onrender.com/api`)

Orden: base de datos, luego backend, luego frontend, y al final poner el link del frontend en `FRONT_URL` del backend.

## 4. Como probarlo rapido (para la defensa)
1. Registrarse con una clave debil: la rechaza. Con `Clave#2026`: pasa y queda como admin
2. Equivocarse 3 veces en el login: bloquea 5 minutos
3. Entrar, crear un cliente y un pedido: el presupuesto se calcula solo
4. Cambiar el estado del pedido desde la tabla
5. Ver PDF, ver Estadisticas y ver Log de acceso
6. Eliminar un pedido y mostrar en MySQL que la fila sigue con `activo = 0`

## 5. Formula del presupuesto
presupuesto = precio base del producto x factor del material x cantidad

Precios base (Bs): tarjetas 0.5, volantes 0.3, afiches 4, banners 25, libros 18
Factor del material: papel bond 1, papel couche 1.4, cartulina 1.7, vinil 2.2
Ejemplo: 500 tarjetas en cartulina = 0.5 x 1.7 x 500 = Bs 425
