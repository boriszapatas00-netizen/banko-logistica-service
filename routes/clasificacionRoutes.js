// routes/clasificacionRoutes.js
const express = require('express');
const router = express.Router();
const clasificacionController = require('../controllers/clasificacionController');

// --- Middleware de Autenticación (Simulado) ---
const checkAuth = (req, res, next) => {
  console.log('[Auth Simulado] Verificando token de Clasificación...');
  next(); 
};

// 1. Ruta para aceptar la recepción de un bloque (Handshake)
router.post('/bloques/:id/aceptar-recepcion', checkAuth, clasificacionController.aceptarRecepcion);

// 2. Ruta para auditar y transferir un bloque (Regla 3%)
router.post('/bloques/:id/transferir', checkAuth, clasificacionController.transferirBloque);


module.exports = router;