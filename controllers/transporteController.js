// controllers/transporteController.js
// Maneja la lógica del Rol Transporte: Reservar, Retirar y Entregar.

const db = require('../db/db');
const { randomUUID } = require('crypto');

// --- 1. Transportista reserva un bloque (Flujo "Uber") ---
// Endpoint: POST /api/v1/logistica/bloques/:id/reserve
const reserveBlock = async (req, res) => {
  const { id: bloqueId } = req.params; 
  const transportistaId = "transportista-uuid-789"; // Simulado

  if (!bloqueId) {
    return res.status(400).json({ status: 'error', message: 'Falta el ID del bloque' });
  }

  console.log(`[LOGISTICA] SIMULACIÓN: Transportista ${transportistaId} intenta reservar Bloque ${bloqueId}`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    // (Real) UPDATE bloques SET estado = 'reservado', transporte_reservado_id = $1...
    
    const bloqueReservado = {
      bloque_id: bloqueId,
      estado: 'reservado', 
      transporte_reservado_id: transportistaId,
      ts_reserva: new Date().toISOString()
    };
    res.status(200).json({ status: 'ok', message: 'Bloque reservado exitosamente (Simulado)', data: bloqueReservado });

  } catch (error) {
    console.error('[LOGISTICA] Error en reserveBlock:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 2. Transportista retira el bloque del MRF ---
// Endpoint: POST /api/v1/logistica/bloques/:id/retirar
const retirarBloque = async (req, res) => {
  const { id: bloqueId } = req.params;
  const transportistaId = "transportista-uuid-789"; // Simulado

  console.log(`[LOGISTICA] SIMULACIÓN: Transportista ${transportistaId} intenta retirar Bloque ${bloqueId}`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    // (Real) UPDATE bloques SET estado = 'retirado'...
    
    console.log(`[LOGISTICA] SIMULACIÓN: Bloque ${bloqueId} retirado. Notificando a Clasificación...`);

    const bloqueRetirado = {
      bloque_id: bloqueId,
      estado: 'retirado', 
      ts_retiro: new Date().toISOString()
    };
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Bloque retirado exitosamente (Simulado)', 
      data: bloqueRetirado 
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en retirarBloque:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 3. Transportista entrega el bloque en Clasificación (Handshake) ---
// Endpoint: POST /api/v1/logistica/bloques/:id/entregar-bloque
// Acción: Inicia el "handshake". Pone el bloque en 'entrega_pendiente'.
const entregarBloque = async (req, res) => {
  const { id: bloqueId } = req.params;
  const transportistaId = "transportista-uuid-789"; // Simulado
  
  console.log(`[LOGISTICA] SIMULACIÓN: Transportista ${transportistaId} inicia entrega de Bloque ${bloqueId}`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    // (Real) UPDATE bloques SET estado = 'entrega_pendiente'...
    // WHERE estado = 'retirado' AND transporte_reservado_id = $1

    // (Simulación)
    console.log(`[LOGISTICA] ALERTA (Rol Clasificación): "Bloque ${bloqueId} está en recepción. Confirme."`);

    const bloquePendiente = {
      bloque_id: bloqueId,
      estado: 'entrega_pendiente', // <-- El estado clave del handshake
      ts_entrega_iniciada: new Date().toISOString()
    };
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Entrega iniciada. Esperando confirmación de Clasificación (Simulado)', 
      data: bloquePendiente 
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en entregarBloque:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- EXPORTS ---
module.exports = {
  reserveBlock,
  retirarBloque,
  entregarBloque,
};