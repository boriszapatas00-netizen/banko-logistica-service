// db/db.js
const { Pool } = require('pg');
require('dotenv').config();

const simulate = process.env.SIMULATE_DB === 'true';

// Configuración de la conexión real
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Requerido por Neon DB
  }
});

// Pool simulado (para avanzar sin DB real)
const mockPool = {
  query: (text, params) => {
    console.log(`[DB SIMULACIÓN] Consulta Ejecutada: ${text}`, params || '');
    // Simulamos una respuesta exitosa genérica
    return Promise.resolve({
      rows: [], // Devolvemos un array vacío por defecto
      rowCount: 0
    });
  }
};

const db = {
  // Función para conectar y verificar
  connect: async () => {
    if (simulate) {
      console.log('[DB SIMULACIÓN] La DB está en MODO SIMULACIÓN.');
      return mockPool;
    }
    try {
      await pool.query('SELECT 1'); // Intenta una consulta simple
      console.log('[DB REAL] Conexión a Neon PostgreSQL exitosa.');
      return pool;
    } catch (error) {
      console.error('[DB REAL] FALLO la conexión a Neon DB:', error.message);
      console.warn('[DB SIMULACIÓN] Activando MODO SIMULACIÓN como contingencia.');
      // Si falla la conexión real, forzamos el mockPool
      process.env.SIMULATE_DB = 'true';
      return mockPool;
    }
  },
  // Exportamos la función 'query' para usarla en los controladores
  query: (text, params) => {
    const targetPool = (process.env.SIMULATE_DB === 'true') ? mockPool : pool;
    return targetPool.query(text, params);
  }
};

module.exports = db;