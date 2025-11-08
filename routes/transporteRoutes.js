// routes/transporteRoutes.js
const express = require('express');
const router = express.Router();
const transporteController = require('../controllers/transporteController');

// --- Middleware de Autenticación (Simulado) ---
const checkAuth = (req, res, next) => {
  console.log('[Auth Simulado] Verificando token de Transportista...');
  next(); 
};

// 1. Ruta para reservar un bloque (Azul Petronas)
router.post('/bloques/:id/reserve', checkAuth, transporteController.reserveBlock);

// 2. Ruta para confirmar el retiro del bloque desde el MRF
router.post('/bloques/:id/retirar', checkAuth, transporteController.retirarBloque);

// 3. Ruta para iniciar la entrega del bloque en Clasificación
router.post('/bloques/:id/entregar-bloque', checkAuth, transporteController.entregarBloque); 


module.exports = router;