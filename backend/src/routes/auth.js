// registro login logout captcha y recuperar clave
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body } = require('express-validator');
const db = require('../db');
const validar = require('../middleware/validar');
const { auth } = require('../middleware/auth');
const { fuerzaClave } = require('../clave');
const captcha = require('../captcha');

const MAX_INTENTOS = 3;
const MINUTOS_BLOQUEO = 5;

// guarda una fila en el log de acceso
async function guardarLog(usuario, req, evento) {
  await db.query(
    'INSERT INTO log_acceso (usuario, ip, evento, browser) VALUES (?,?,?,?)',
    [usuario, req.ip, evento, req.headers['user-agent'] || 'desconocido']
  );
}
//13.Guarda usuario,IP,evento y navegador
//la fecha y hora las pone la base no conecta 

router.get('/captcha', (req, res) => res.json(captcha.nuevo()));

router.post('/registro',
  body('nombre').trim().isLength({ min: 3 }).withMessage('Nombre minimo 3 letras'),
  body('email').isEmail().withMessage('Correo no valido'),
  body('password').isLength({ min: 6 }).withMessage('Clave minimo 6 caracteres'),
  validar,
  async (req, res) => {
    const { nombre, email, password } = req.body;
    if (fuerzaClave(password) === 'debil') {
      return res.status(400).json({ error: 'La clave es debil usa mayusculas numeros y simbolos' });
    }
    const [ya] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (ya.length) return res.status(400).json({ error: 'Ese correo ya existe' });

    const hash = await bcrypt.hash(password, 10); // encriptar
    // el primer usuario es admin los demas operarios
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM usuarios');
    const rol = total === 0 ? 'admin' : 'operario';
    await db.query('INSERT INTO usuarios (nombre,email,password,rol) VALUES (?,?,?,?)',
      [nombre, email, hash, rol]);
    res.json({ mensaje: 'Usuario registrado', rol });
  });

router.post('/login',
  body('email').isEmail().withMessage('Correo no valido'),
  body('password').notEmpty().withMessage('Escribe la clave'),
  validar,
  async (req, res) => {
    const { email, password, captchaId, captchaRespuesta } = req.body;

    if (!captcha.verificar(captchaId, captchaRespuesta)) {
      return res.status(400).json({ error: 'Captcha incorrecto' });
    }

    const [filas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    const u = filas[0];
    if (!u) {
      await guardarLog(email, req, 'fallo');
      return res.status(401).json({ error: 'Correo o clave incorrectos' });
    }

    // esta bloqueado todavia
    if (u.bloqueado_hasta && new Date(u.bloqueado_hasta) > new Date()) {
      return res.status(423).json({ error: `Cuenta bloqueada espera ${MINUTOS_BLOQUEO} minutos` });
    }

    const ok = await bcrypt.compare(password, u.password);
    if (!ok) {
      const intentos = u.intentos + 1;
      //no caso de aplicar investigar como.
      //11.Cada fallo suma 1 al tercero la cuenta se bloquea 
      //5 minutos y después puede entrar otra vez
      if (intentos >= MAX_INTENTOS) {
        await db.query(
          'UPDATE usuarios SET intentos = 0, bloqueado_hasta = DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE id = ?',
          [MINUTOS_BLOQUEO, u.id]);
        await guardarLog(email, req, 'fallo');
        return res.status(423).json({ error: `3 intentos fallidos cuenta bloqueada ${MINUTOS_BLOQUEO} minutos` });
      }
      await db.query('UPDATE usuarios SET intentos = ? WHERE id = ?', [intentos, u.id]);
      await guardarLog(email, req, 'fallo');
      return res.status(401).json({ error: `Clave incorrecta te quedan ${MAX_INTENTOS - intentos} intentos` });
    }

    // todo bien
    await db.query('UPDATE usuarios SET intentos = 0, bloqueado_hasta = NULL WHERE id = ?', [u.id]);
    await guardarLog(email, req, 'ingreso');
    const token = jwt.sign({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol },
      process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, usuario: { nombre: u.nombre, email: u.email, rol: u.rol } });
  });

router.post('/logout', auth, async (req, res) => {
  await guardarLog(req.usuario.email, req, 'salida');
  res.json({ mensaje: 'Sesion cerrada' });
});

// paso 1 de recuperar se pide un codigo
router.post('/olvide',
  body('email').isEmail().withMessage('Correo no valido'),
  validar,
  async (req, res) => {
    const [filas] = await db.query('SELECT id FROM usuarios WHERE email = ?', [req.body.email]);
    const respuesta = { mensaje: 'Si el correo existe se genero un codigo de recuperacion' };
    if (filas.length) {
      //
      const codigo = crypto.randomBytes(3).toString('hex'); // ej a1b2c3
      //12.se genera un codigo que dura 15 minutos
      //el codigo sale en la pantalla
      await db.query(
        'UPDATE usuarios SET token_reset = ?, reset_expira = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?',
        [codigo, filas[0].id]);
      // aqui se enviaria por correo (nodemailer) en demo se muestra
      console.log('Codigo de recuperacion para', req.body.email, ':', codigo);
      if (process.env.MODO_DEMO === 'true') respuesta.codigo_demo = codigo;
    }
    res.json(respuesta);
  });

// paso 2: con el codigo se cambia la clave
router.post('/recuperar',
  body('email').isEmail().withMessage('Correo no valido'),
  body('codigo').notEmpty().withMessage('Falta el codigo'),
  body('password').isLength({ min: 6 }).withMessage('Clave minimo 6 caracteres'),
  validar,
  async (req, res) => {
    const { email, codigo, password } = req.body;
    if (fuerzaClave(password) === 'debil') {
      return res.status(400).json({ error: 'La clave es debil' });
    }
    const [filas] = await db.query(
      'SELECT id FROM usuarios WHERE email = ? AND token_reset = ? AND reset_expira > NOW()',
      [email, codigo]);
    if (!filas.length) return res.status(400).json({ error: 'Codigo invalido o vencido' });

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'UPDATE usuarios SET password = ?, token_reset = NULL, reset_expira = NULL, intentos = 0, bloqueado_hasta = NULL WHERE id = ?',
      [hash, filas[0].id]);
    res.json({ mensaje: 'Clave cambiada ya puedes ingresar' });
  });

module.exports = router;
