-- base de datos de la imprenta
CREATE DATABASE IF NOT EXISTS imprenta CHARACTER SET utf8mb4;
USE imprenta;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,          -- guardada con bcrypt (encriptada)
  rol ENUM('admin','operario') NOT NULL DEFAULT 'operario',
  intentos INT NOT NULL DEFAULT 0,         -- intentos fallidos de login
  bloqueado_hasta DATETIME NULL,           -- hasta cuando esta bloqueado
  token_reset VARCHAR(100) NULL,           -- para recuperar clave
  reset_expira DATETIME NULL
);

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  contacto VARCHAR(100) NOT NULL,
  activo TINYINT NOT NULL DEFAULT 1        -- 1 existe 0 eliminado logico
);
--backend,schema sql esto , punto 1
CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  tipo_producto VARCHAR(30) NOT NULL,
  material VARCHAR(30) NOT NULL,
  cantidad INT NOT NULL,
  especificaciones VARCHAR(255) NULL,
  presupuesto DECIMAL(10,2) NOT NULL,
  fecha_entrega DATE NOT NULL,
  estado ENUM('pendiente','en produccion','entregado') NOT NULL DEFAULT 'pendiente',
  activo TINYINT NOT NULL DEFAULT 1,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE IF NOT EXISTS log_acceso (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(100) NOT NULL,
  ip VARCHAR(60) NOT NULL,
  evento VARCHAR(20) NOT NULL,             -- ingreso | salida | fallo
  browser VARCHAR(255) NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
