// controllers/transformacionController.js
// Maneja la lógica del Rol Transformación: Aceptar y Recibir.

const db = require('../db/db');
const { randomUUID } = require('crypto');

// --- 1. Transformación acepta la oferta (Inicia Trazabilidad 4) ---
// Endpoint: POST /api/v1/transformacion/bloques/:id/aceptar-oferta
const aceptarOferta = async (req, res) => {
  const { id: bloqueId } = req.params;
  const transformadorId = "transf-norte-uuid-789"; // Simulado

  console.log(`[LOGISTICA] SIMULACIÓN: Transformador ${transformadorId} acepta oferta por Bloque ${bloqueId}`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    
    // 1. (Real) Actualizar el bloque
    // UPDATE bloques SET estado = 'transporte_pendiente_transformacion', transformador_asignado_id = $1 WHERE bloque_id = $2 AND estado = 'transferencia_pendiente'
    
    // 2. (Real) Crear el segundo "Viaje" (Transporte 2.0)
    console.log(`[LOGISTICA] IA (Simulada): Creando misión de Transporte (Clasificación -> Transformación)`);
    // INSERT INTO transportes (bloque_id, transportista_id, tipo_transporte, estado) VALUES (...)
    
    // 3. (Real) Alertar al Transportista asignado.
    console.log(`[LOGISTICA] ALERTA (Rol Transporte): "Nueva Misión. Retiro en 'Clasif-Sur'. Entrega en 'Transf-Norte'."`);

    const bloqueOfertado = {
      bloque_id: bloqueId,
      estado: 'transporte_pendiente_transformacion', // Nuevo estado
      transformador_asignado_id: transformadorId
    };
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Oferta aceptada. Misión de transporte creada (Simulado)', 
      data: bloqueOfertado 
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en aceptarOferta:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 2. Transformación recibe el bloque (Cierre de Trazabilidad) ---
// Endpoint: POST /api/v1/transformacion/bloques/:id/recibir-bloque
const recibirBloque = async (req, res) => {
  const { id: bloqueId } = req.params;

  console.log(`[LOGISTICA] SIMULACIÓN: Transformador recibe Bloque ${bloqueId}. CERRANDO TRAZABILIDAD.`);

  try {
    // --- LÓGICA DE SIMULACIÓN ---
    
    // 1. (Real) Actualizar el bloque
    // UPDATE bloques SET estado = 'cerrado', ts_cerrado = NOW() WHERE bloque_id = $1
    
    // 2. (Real) Calcular Huella de Carbono Total
    const co2_total_kg = 1.25; // Simulado
    console.log(`[LOGISTICA] CÁLCULO (Eco. Circular): CO2 Total del Bloque ${bloqueId}: ${co2_total_kg}kg`);

    // 3. (Real) Generar el Reporte de Trazabilidad (Ley REP)
    
    const bloqueCerrado = {
      bloque_id: bloqueId,
      estado: 'cerrado', // <-- Fin del ciclo
      ts_cerrado: new Date().toISOString(),
      co2_total_kg_simulado: co2_total_kg
    };
    
    res.status(200).json({ 
      status: 'ok', 
      message: 'Bloque recibido. Trazabilidad cerrada (Simulado)', 
      data: bloqueCerrado 
    });

  } catch (error)
 {
    console.error('[LOGISTICA] Error en recibirBloque:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- EXPORTS ---
module.exports = {
  aceptarOferta,
  recibirBloque,
};