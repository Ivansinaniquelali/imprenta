// reporte pdf y estadisticas
const router = require('express').Router();
const PDFDocument = require('pdfkit');
const db = require('../db');
const { auth, soloRol } = require('../middleware/auth');

router.use(auth);

// datos para el grafico
router.get('/estadisticas', async (req, res) => {
  //8.La base cuenta los pedidos por estado y suma montos por producto
  //Chart.js los dibuja
  const [porEstado] = await db.query(
    'SELECT estado, COUNT(*) AS total FROM pedidos WHERE activo = 1 GROUP BY estado');
  const [porTipo] = await db.query(
    'SELECT tipo_producto AS tipo, SUM(presupuesto) AS monto FROM pedidos WHERE activo = 1 GROUP BY tipo_producto');
  res.json({ porEstado, porTipo });
});

// pdf con la lista de pedidos
router.get('/pedidos.pdf', async (req, res) => {
  const [filas] = await db.query(
    `SELECT p.id, c.nombre AS cliente, p.tipo_producto, p.cantidad, p.presupuesto, p.fecha_entrega, p.estado
     FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
     WHERE p.activo = 1 ORDER BY p.id`);
//7.El servidor consulta los pedidos activos y con la librería pdfkit dibuja la tabla y el total
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename=reporte_pedidos.pdf');
  doc.pipe(res);

  doc.fontSize(18).text('Reporte de pedidos - Imprenta', { align: 'center' });
  doc.fontSize(10).text('Fecha: ' + new Date().toLocaleString(), { align: 'center' });
  doc.moveDown();

  // columnas
  const x = [40, 70, 170, 250, 305, 365, 450];
  const titulos = ['ID', 'Cliente', 'Producto', 'Cant.', 'Monto', 'Entrega', 'Estado'];
  let y = doc.y;
  doc.font('Helvetica-Bold');
  titulos.forEach((t, i) => doc.text(t, x[i], y));
  doc.font('Helvetica');
  y += 18;

  let total = 0;
  filas.forEach(f => {
    if (y > 760) { doc.addPage(); y = 40; }
    const fila = [f.id, f.cliente, f.tipo_producto, f.cantidad, 'Bs ' + f.presupuesto, f.fecha_entrega, f.estado];
    fila.forEach((v, i) => doc.text(String(v), x[i], y, { width: (x[i + 1] || 560) - x[i] - 4, lineBreak: false }));
    total += Number(f.presupuesto);
    y += 16;
  });
  doc.font('Helvetica-Bold').text('Total: Bs ' + total.toFixed(2), 40, y + 10);
  doc.end();
});

// log de acceso solo admin
router.get('/log', soloRol('admin'), async (req, res) => {
  const [filas] = await db.query('SELECT * FROM log_acceso ORDER BY id DESC LIMIT 200');
  res.json(filas);
});

module.exports = router;
