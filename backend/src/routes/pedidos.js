// 3punto ,crud de pedidos con eliminacion logica
const router = require('express').Router();
const { body } = require('express-validator');
const db = require('../db');
const validar = require('../middleware/validar');
const { auth, soloRol } = require('../middleware/auth');
const { calcular, PRECIOS, FACTOR } = require('../presupuesto');

const reglas = [
  body('cliente_id').isInt({ min: 1 }).withMessage('Elige un cliente'),
  body('tipo_producto').isIn(Object.keys(PRECIOS)).withMessage('Tipo de producto no valido'),
  body('material').isIn(Object.keys(FACTOR)).withMessage('Material no valido'),
  body('cantidad').isInt({ min: 1, max: 100000 }).withMessage('Cantidad entre 1 y 100000'),
  body('fecha_entrega').isISO8601().withMessage('Fecha no valida'),
  body('estado').optional().isIn(['pendiente', 'en produccion', 'entregado']).withMessage('Estado no valido'),
  body('especificaciones').optional({ nullable: true }).isLength({ max: 255 }).withMessage('Especificaciones muy largas'),
  validar
];

router.use(auth);

// lista de precios para el formulario
router.get('/opciones', (req, res) => res.json({ precios: PRECIOS, factores: FACTOR }));

router.get('/', async (req, res) => {
  const [filas] = await db.query(
    `SELECT p.*, c.nombre AS cliente FROM pedidos p
     JOIN clientes c ON c.id = p.cliente_id
     WHERE p.activo = 1 ORDER BY p.id DESC`);
  res.json(filas);
});

router.post('/', reglas, async (req, res) => {
  const { cliente_id, tipo_producto, material, cantidad, especificaciones, fecha_entrega, estado } = req.body;
  const presupuesto = calcular(tipo_producto, material, cantidad); // lo calcula el servidor
  const [r] = await db.query(
    `INSERT INTO pedidos (cliente_id,tipo_producto,material,cantidad,especificaciones,presupuesto,fecha_entrega,estado)
     VALUES (?,?,?,?,?,?,?,?)`,
    [cliente_id, tipo_producto, material, cantidad, especificaciones || '', presupuesto, fecha_entrega, estado || 'pendiente']);
  res.json({ id: r.insertId, presupuesto });
});

router.put('/:id', reglas, async (req, res) => {
  const { cliente_id, tipo_producto, material, cantidad, especificaciones, fecha_entrega, estado } = req.body;
  const presupuesto = calcular(tipo_producto, material, cantidad);
  await db.query(
    `UPDATE pedidos SET cliente_id=?, tipo_producto=?, material=?, cantidad=?, especificaciones=?,
     presupuesto=?, fecha_entrega=?, estado=? WHERE id=? AND activo=1`,
    [cliente_id, tipo_producto, material, cantidad, especificaciones || '', presupuesto, fecha_entrega, estado || 'pendiente', req.params.id]);
  res.json({ mensaje: 'Pedido actualizado', presupuesto });
});
//3.Se crea,lista,edita y elimina
//Ay error arrglar en la tarde
router.delete('/:id', soloRol('admin'), async (req, res) => {
  await db.query('UPDATE pedidos SET activo = 0 WHERE id = ?', [req.params.id]);
  res.json({ mensaje: 'Pedido eliminado' });
});

module.exports = router;
