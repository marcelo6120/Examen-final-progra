// database.js
// -----------------------------------------------------------------------
// Módulo encargado de toda la lógica de persistencia con SQLite.
// Define la entidad "medicamento" y expone funciones CRUD reutilizables
// para el resto de la aplicación.
// -----------------------------------------------------------------------

import * as SQLite from 'expo-sqlite';

// Abrimos (o creamos) la base de datos local. Se guarda en el dispositivo.
const db = SQLite.openDatabaseSync('medicamentos.db');

/**
 * Crea la tabla "medicamentos" si no existe.
 * Campos de la entidad:
 *  - id: identificador único autoincremental
 *  - nombre: nombre del medicamento
 *  - dosis: dosis a tomar (ej. "1 tableta", "5ml")
 *  - hora: hora programada para la toma (formato HH:MM)
 *  - notas: notas adicionales opcionales
 *  - fechaCreacion: fecha en que se registró el medicamento
 */
export const initDatabase = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS medicamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      nombre TEXT NOT NULL,
      dosis TEXT NOT NULL,
      hora TEXT NOT NULL,
      notas TEXT,
      fechaCreacion TEXT NOT NULL
    );
  `);
};

/**
 * Inserta un nuevo medicamento en la base de datos.
 * @returns {number} id del registro insertado
 */
export const crearMedicamento = (nombre, dosis, hora, notas) => {
  const fecha = new Date().toISOString();
  const result = db.runSync(
    `INSERT INTO medicamentos (nombre, dosis, hora, notas, fechaCreacion)
     VALUES (?, ?, ?, ?, ?);`,
    [nombre, dosis, hora, notas ?? '', fecha]
  );
  return result.lastInsertRowId;
};

/**
 * Obtiene todos los medicamentos ordenados por hora.
 * @returns {Array<Object>} lista de medicamentos
 */
export const obtenerMedicamentos = () => {
  const rows = db.getAllSync(
    `SELECT * FROM medicamentos ORDER BY hora ASC;`
  );
  return rows;
};

/**
 * Obtiene un medicamento por su id.
 */
export const obtenerMedicamentoPorId = (id) => {
  const row = db.getFirstSync(
    `SELECT * FROM medicamentos WHERE id = ?;`,
    [id]
  );
  return row;
};

/**
 * Actualiza un medicamento existente.
 */
export const actualizarMedicamento = (id, nombre, dosis, hora, notas) => {
  db.runSync(
    `UPDATE medicamentos
     SET nombre = ?, dosis = ?, hora = ?, notas = ?
     WHERE id = ?;`,
    [nombre, dosis, hora, notas ?? '', id]
  );
};

/**
 * Elimina un medicamento por su id.
 */
export const eliminarMedicamento = (id) => {
  db.runSync(`DELETE FROM medicamentos WHERE id = ?;`, [id]);
};
