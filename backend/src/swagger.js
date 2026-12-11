// documentacion de la api (swagger) hecha a mano y simple
const seg = [{ bearerAuth: [] }];
const ok = { 200: { description: 'OK' } };

module.exports = {
  openapi: '3.0.0',
  info: { title: 'API Imprenta', version: '1.0.0', description: 'Sistema web para imprenta - INF-133' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/api/auth/captcha': { get: { tags: ['Auth'], summary: 'Pide un captcha', responses: ok } },
    '/api/auth/registro': { post: { tags: ['Auth'], summary: 'Registra usuario (clave encriptada y validada)',
      requestBody: { content: { 'application/json': { example: { nombre: 'Ivan', email: 'ivan@correo.com', password: 'Clave#2026' } } } }, responses: ok } },
    '/api/auth/login': { post: { tags: ['Auth'], summary: 'Login con captcha (3 intentos y se bloquea)',
      requestBody: { content: { 'application/json': { example: { email: 'ivan@correo.com', password: 'Clave#2026', captchaId: 'id', captchaRespuesta: '7' } } } }, responses: ok } },
    '/api/auth/logout': { post: { tags: ['Auth'], summary: 'Cierra sesion y guarda en el log', security: seg, responses: ok } },
    '/api/auth/olvide': { post: { tags: ['Auth'], summary: 'Genera codigo para recuperar clave',
      requestBody: { content: { 'application/json': { example: { email: 'ivan@correo.com' } } } }, responses: ok } },
    '/api/auth/recuperar': { post: { tags: ['Auth'], summary: 'Cambia la clave con el codigo',
      requestBody: { content: { 'application/json': { example: { email: 'ivan@correo.com', codigo: 'a1b2c3', password: 'Nueva#2026' } } } }, responses: ok } },
    '/api/clientes': {
      get: { tags: ['Clientes'], summary: 'Lista clientes activos', security: seg, responses: ok },
      post: { tags: ['Clientes'], summary: 'Crea cliente', security: seg,
        requestBody: { content: { 'application/json': { example: { nombre: 'Libreria Sol', telefono: '70012345', contacto: 'Maria' } } } }, responses: ok } },
    '/api/clientes/{id}': {
      put: { tags: ['Clientes'], summary: 'Edita cliente', security: seg, parameters: [{ name: 'id', in: 'path', required: true }], responses: ok },
      delete: { tags: ['Clientes'], summary: 'Eliminacion logica (solo admin)', security: seg, parameters: [{ name: 'id', in: 'path', required: true }], responses: ok } },
    '/api/pedidos': {
      get: { tags: ['Pedidos'], summary: 'Lista pedidos activos', security: seg, responses: ok },
      post: { tags: ['Pedidos'], summary: 'Crea pedido (el servidor calcula el presupuesto)', security: seg,
        requestBody: { content: { 'application/json': { example: { cliente_id: 1, tipo_producto: 'tarjetas', material: 'cartulina', cantidad: 500, especificaciones: 'a color', fecha_entrega: '2026-12-20', estado: 'pendiente' } } } }, responses: ok } },
    '/api/pedidos/{id}': {
      put: { tags: ['Pedidos'], summary: 'Edita pedido', security: seg, parameters: [{ name: 'id', in: 'path', required: true }], responses: ok },
      delete: { tags: ['Pedidos'], summary: 'Eliminacion logica (solo admin)', security: seg, parameters: [{ name: 'id', in: 'path', required: true }], responses: ok } },
    '/api/reportes/estadisticas': { get: { tags: ['Reportes'], summary: 'Datos del grafico', security: seg, responses: ok } },
    '/api/reportes/pedidos.pdf': { get: { tags: ['Reportes'], summary: 'Reporte PDF de pedidos', security: seg, responses: ok } },
    '/api/reportes/log': { get: { tags: ['Reportes'], summary: 'Log de acceso (solo admin)', security: seg, responses: ok } }
  }
};
