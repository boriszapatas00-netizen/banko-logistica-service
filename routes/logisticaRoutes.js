// routes/logisticaRoutes.js
const express = require('express');
const router = express.Router();
// Asegúrate que el controlador tiene o tendrá el método 'cerrarDeposito'
const trazabilidadController = require('../controllers/trazabilidadController'); 

// --- Middleware de Autenticación (Simulado por ahora) ---
const checkAuth = (req, res, next) => {
  console.log('[Auth Simulado] Verificando token...');
  // En un entorno de producción, aquí iría la lógica real de JWT.
  next(); 
};


// 1. Reciclador escanea en casa (Paso 1)
router.post('/depositos/scan', checkAuth, trazabilidadController.scanDeposito);

// 2. MRF confirma recepción (Paso 2)
router.post('/depositos/confirm', checkAuth, trazabilidadController.confirmDeposito);

// 3. MRF reporta 90% y crea el bloque (Paso 3) 
router.post('/mrfs/notify-full', checkAuth, trazabilidadController.notifyMrfFull);

// 4. (NUEVO) Reciclador pide su historial
router.get('/depositos/historial', checkAuth, trazabilidadController.getHistorialDepositos);

// 5. (CRÍTICO - AGREGADO) Reciclador cierra su depósito en el MRF 
// Recibe: mrfId, scannedCodes[], transportBonus (5% o 0%).
router.post('/reciclador/cerrar-deposito', checkAuth, trazabilidadController.cerrarDeposito); 


module.exports = router;