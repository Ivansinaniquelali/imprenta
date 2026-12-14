//servidor principal
require('dotenv').config();
require('express-async-errors'); // atrapa errores de async
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swagger = require('./swagger');

const app = express();
app.set('trust proxy', true); // para sacar la ip real en hosting
app.use(cors({ origin: process.env.FRONT_URL ? process.env.FRONT_URL.split(',') : true }));
app.use(express.json());
//punto 5 Uso Express
app.use('/api/auth', require('./routes/auth'));
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/pedidos', require('./routes/pedidos'));
app.use('/api/reportes', require('./routes/reportes'));
//15.en la dirección api-docs se ven y se prueban las rutas
//as protegidas piden el token ,me olvide que token investigar
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swagger));
app.get('/', (req, res) => res.send('API Imprenta funcionando ver /api-docs'));

// errores no esperados
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Servidor en http://localhost:' + PORT));
