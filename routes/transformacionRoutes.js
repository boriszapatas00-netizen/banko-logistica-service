// routes/transformacionRoutes.js
const express = require('express');
const router = express.Router();
const transformacionController = require('../controllers/transformacionController');

// --- Middleware de Autenticación (Simulado) ---
const checkAuth = (req, res, next) => {
  console.log('[Auth Simulado] Verificando token de Transformación...');
  next(); 
};

// 1. Ruta para aceptar la oferta de un bloque auditado
router.post('/bloques/:id/aceptar-oferta', checkAuth, transformacionController.aceptarOferta);

// 2. Ruta para confirmar la recepción final del bloque (Cierre)
router.post('/bloques/:id/recibir-bloque', checkAuth, transformacionController.recibirBloque);


module.exports = router;