CREATE DATABASE IF NOT EXISTS richard_kelly
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE richard_kelly;

DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  identificacion VARCHAR(20) NOT NULL,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL,
  cargo ENUM('Doctor', 'Especialista', 'Administrativo') NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  estado ENUM('Activado', 'Desactivado') NOT NULL DEFAULT 'Activado',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY idx_usuarios_identificacion (identificacion),
  UNIQUE KEY idx_usuarios_email (email)
);

-- Credenciales de demostracion solamente; no reutilizar en produccion.
-- Contrasena de prueba para richard.doctor: password
-- Hash bcrypt de "password" (coste 10).
INSERT INTO usuarios
  (identificacion, nombre, apellido, email, cargo, telefono, nombre_usuario, contrasena, estado)
VALUES
  ('10001', 'Richard', 'Kelly', 'richard.doctor@example.com', 'Doctor', '5550101001', 'richard.doctor',
   '$2b$10$k8/N1vFCASyGrgem/baipOzDgj/T4HMhGsDbZwKUGnJRZbuXUgx72', 'Activado');

-- Contrasena de prueba para elena.especialista: password
INSERT INTO usuarios
  (identificacion, nombre, apellido, email, cargo, telefono, nombre_usuario, contrasena, estado)
VALUES
  ('10002', 'Elena', 'Morales', 'elena.especialista@example.com', 'Especialista', '5550101002', 'elena.especialista',
   '$2b$10$k8/N1vFCASyGrgem/baipOzDgj/T4HMhGsDbZwKUGnJRZbuXUgx72', 'Activado');

-- Contrasena de prueba para marco.administrativo: password
INSERT INTO usuarios
  (identificacion, nombre, apellido, email, cargo, telefono, nombre_usuario, contrasena, estado)
VALUES
  ('10003', 'Marco', 'Silva', 'marco.administrativo@example.com', 'Administrativo', '5550101003', 'marco.administrativo',
   '$2b$10$k8/N1vFCASyGrgem/baipOzDgj/T4HMhGsDbZwKUGnJRZbuXUgx72', 'Desactivado');
