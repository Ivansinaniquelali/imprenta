// crud de clientes con eliminacion logica
const router = require('express').Router();
const { body } = require('express-validator');
const db = require('../db');
const validar = require('../middleware/validar');
const { auth, soloRol } = require('../middleware/auth');
//6.valido el frontend para avisar rapido al backend
const reglas = [
  body('nombre').trim().isLength({ min: 3 }).withMessage('Nombre minimo 3 letras'),
  body('telefono').matches(/^[0-9]{7,12}$/).withMessage('Telefono solo numeros de 7 a 12 digitos'),
  body('contacto').trim().isLength({ min: 3 }).withMessage('Escribe el contacto'),
  validar
];

router.use(auth);

router.get('/', async (req, res) => {
  const [filas] = await db.query('SELECT * FROM clientes WHERE activo = 1 ORDER BY id DESC');
  res.json(filas);
});

router.post('/', reglas, async (req, res) => {
  const { nombre, telefono, contacto } = req.body;
  const [r] = await db.query('INSERT INTO clientes (nombre,telefono,contacto) VALUES (?,?,?)',
    [nombre, telefono, contacto]);
  res.json({ id: r.insertId });
});

router.put('/:id', reglas, async (req, res) => {
  const { nombre, telefono, contacto } = req.body;
  await db.query('UPDATE clientes SET nombre=?, telefono=?, contacto=? WHERE id=? AND activo=1',
    [nombre, telefono, contacto, req.params.id]);
  res.json({ mensaje: 'Cliente actualizado' });
});

// eliminacion logica: solo se pone activo = 0 (solo admin)
router.delete('/:id', soloRol('admin'), async (req, res) => {
  await db.query('UPDATE clientes SET activo = 0 WHERE id = ?', [req.params.id]);
  await db.query('UPDATE pedidos SET activo = 0 WHERE cliente_id = ?', [req.params.id]);
  res.json({ mensaje: 'Cliente eliminado' });
});

module.exports = router;
