// server.js
const express = require('express');
const cors = require('cors');
const db = require('./db/db');
require('dotenv').config();

// --- 1. Importar Rutas ---
const publicRoutes = require('./routes/publicRoutes');
const logisticaRoutes = require('./routes/logisticaRoutes'); // Trazabilidad 1
const transporteRoutes = require('./routes/transporteRoutes');
const clasificacionRoutes = require('./routes/clasificacionRoutes');
const transformacionRoutes = require('./routes/transformacionRoutes'); // <-- AÑADE ESTA LÍNEA

const app = express();
const PORT = process.env.PORT || 3002;

// --- Middlewares (Configuraciones) ---
app.use(cors()); 
app.use(express.json()); 

// --- 2. Usar Rutas ---

// Rutas Públicas (Mapa)
app.use('/api/v1/public', publicRoutes);

// Rutas de Logística (Trazabilidad 1, MRF)
app.use('/api/v1/logistica', logisticaRoutes);

// Rutas de Transportista (Trazabilidad 2)
app.use('/api/v1/logistica', transporteRoutes);

// Rutas de Clasificación (Trazabilidad 3)
app.use('/api/v1/clasificacion', clasificacionRoutes);

// Rutas de Transformación (Trazabilidad 4 - Cierre)
app.use('/api/v1/transformacion', transformacionRoutes); // <-- AÑADE ESTA LÍNEA


// --- Inicio del Servidor ---
const startServer = async () => {
  await db.connect(); // Intenta conectar a la DB (o activa simulación)
  app.listen(PORT, () => {
    console.log(`[05.3_LOGISTICA] Servicio corriendo en http://localhost:${PORT}`);
  });
};

startServer();