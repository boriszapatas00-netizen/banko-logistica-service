// routes/publicRoutes.js
const express = require('express');
const router = express.Router();
const mapaController = require('../controllers/mapaController');

// Definimos la ruta: GET /api/v1/public/mapa-oportunidad
// Y le decimos que la función 'getMapaOportunidad' del controlador la maneje.
router.get('/mapa-oportunidad', mapaController.getMapaOportunidad);

module.exports = router;