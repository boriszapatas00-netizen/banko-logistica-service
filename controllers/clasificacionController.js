// controllers/clasificacionController.js
// Maneja la lógica del Rol Clasificación: Recibir y Auditar (Regla 3%).

const db = require('../db/db');
const { randomUUID } = require('crypto');

// --- 1. Clasificación acepta el bloque (Handshake) ---
// Endpoint: POST /api/v1/clasificacion/bloques/:id/aceptar-recepcion
const aceptarRecepcion = async (req, res) => {
  const { id: bloqueId } = req.params;
  const clasificacionId = "clasif-sur-uuid-456"; // Simulado

  console.log(`[LOGISTICA] SIMULACIÓN: Clasificación ${clasificacionId} acepta Bloque ${bloqueId}`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    // (Real) UPDATE bloques SET estado = 'en_clasificacion', ts_clasificacion = NOW()
    // WHERE bloque_id = $1 AND estado = 'entrega_pendiente' AND clasificacion_id = $2
    
    console.log(`[LOGISTICA] ALERTA (Rol Transporte): "Entrega de ${bloqueId} confirmada. Custodia finalizada."`);
    
    const bloqueAceptado = {
      bloque_id: bloqueId,
      estado: 'en_clasificacion', // <-- Custodia transferida
      ts_clasificacion: new Date().toISOString()
    };
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Bloque aceptado en Clasificación. Transportista liberado (Simulado)', 
      data: bloqueAceptado 
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en aceptarRecepcion:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 2. Clasificación audita y transfiere (Regla 3%) ---
// Endpoint: POST /api/v1/clasificacion/bloques/:id/transferir
const transferirBloque = async (req, res) => {
  const { id: bloqueId } = req.params;
  const { peso_declarado_kg } = req.body; 
  const clasificacionId = "clasif-sur-uuid-456"; // Simulado

  if (!peso_declarado_kg) {
    return res.status(400).json({ status: 'error', message: 'Falta el peso_declarado_kg' });
  }

  console.log(`[LOGISTICA] SIMULACIÓN: Clasificación audita Bloque ${bloqueId} con ${peso_declarado_kg}kg.`);

  try {
    // --- LÓGICA DE SIMULACIÓN (Regla 3%) ---
    
    // 1. (Real) Obtener el peso_estimado del bloque
    // const { rows: bloqueData } = await db.query("SELECT peso_estimado_kg FROM bloques WHERE bloque_id = $1", [bloqueId]);
    const peso_estimado_kg = 150.75; // Simulado (del Paso 3)

    // 2. Aplicar la Regla
    const delta = ((peso_declarado_kg - peso_estimado_kg) / peso_estimado_kg);
    const deltaPorcentaje = (delta * 100).toFixed(2);
    let warningCreado = false;

    console.log(`[LOGISTICA] AUDITORÍA: Peso Estimado: ${peso_estimado_kg}kg, Declarado: ${peso_declarado_kg}kg. Delta: ${deltaPorcentaje}%`);

    if (Math.abs(delta) > 0.03) {
      warningCreado = true;
      console.warn(`[LOGISTICA] AUDITORÍA (WARNING): Delta (${deltaPorcentaje}%) supera el 3% para Bloque ${bloqueId}`);
      // (Real) INSERT INTO warnings (bloque_id, clasificacion_id, ...) VALUES (...)
    }

    // 3. (Real) Actualizar el bloque
    // UPDATE bloques SET estado = 'transferencia_pendiente', peso_declarado_kg = $1...
    
    const bloqueTransferido = {
      bloque_id: bloqueId,
      estado: 'transferencia_pendiente', // <-- Listo para el Transformador
      peso_estimado_kg: peso_estimado_kg,
      peso_declarado_kg: peso_declarado_kg,
      warning_generado: warningCreado
    };

    console.log(`[LOGISTICA] ALERTA (Rol Transformación): "Nuevo Commodity Auditado disponible: ${bloqueId}"`);
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Auditoría completada. Bloque listo para Transformación (Simulado)', 
      data: bloqueTransferido 
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en transferirBloque:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- EXPORTS ---
module.exports = {
  aceptarRecepcion,
  transferirBloque,
};