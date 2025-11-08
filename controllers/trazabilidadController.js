// controllers/trazabilidadController.js
// Maneja la Trazabilidad 1: Origen (Scan, Confirm) y Creación de Bloque (Notify Full)

const db = require('../db/db');
const { randomUUID } = require('crypto'); // Para generar IDs únicos

// --- 1. Reciclador escanea en casa (Paso 1) ---
const scanDeposito = async (req, res) => {
  // (Código existente, sin cambios)
  const { usuarioId, codigo_barras, producto, tipo_material } = req.body;
  if (!usuarioId || !codigo_barras) {
    return res.status(400).json({ status: 'error', message: 'Faltan usuarioId o codigo_barras' });
  }
  const nuevoDeposito = {
    depositoId: randomUUID(),
    usuarioId: usuarioId,
    codigo_barras: codigo_barras,
    producto: producto || 'Producto Simulado',
    tipo_material: tipo_material || 'PET',
    estado: 'en_transito',
    timestamp_inicio: new Date().toISOString()
  };
  try {
    console.log("[LOGISTICA] SIMULACIÓN: Creando depósito 'en_transito'");
    res.status(201).json({ status: 'ok', message: "Depósito 'en_transito' creado (Simulado)", data: nuevoDeposito });
  } catch (error) {
    console.error('[LOGISTICA] Error en scanDeposito:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 2. MRF confirma recepción (Paso 2 - Handshake) ---
const confirmDeposito = async (req, res) => {
  // (Código existente, sin cambios)
  const { mrfId, codigo_barras, usuarioId } = req.body; 
  if (!mrfId || !codigo_barras || !usuarioId) {
    return res.status(400).json({ status: 'error', message: 'Faltan mrfId, codigo_barras o usuarioId' });
  }
  try {
    console.log("[LOGISTICA] SIMULACIÓN: MRF confirmando depósito");
    const depositoFinalizado = {
      depositoId: randomUUID(),
      usuarioId: usuarioId,
      codigo_barras: codigo_barras,
      mrf_id: mrfId,
      estado: 'finalizado',
      timestamp_deposito: new Date().toISOString()
    };
    res.status(200).json({ status: 'ok', message: "Depósito 'finalizado' por MRF (Simulado)", data: depositoFinalizado });
  } catch (error) {
    console.error('[LOGISTICA] Error en confirmDeposito:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- 3. MRF se llena (Paso 3 - Lógica de Creación v2.1) ---
const notifyMrfFull = async (req, res) => {
  // (Código existente, sin cambios)
  const { mrfId } = req.body;
  if (!mrfId) {
    return res.status(400).json({ status: 'error', message: 'Falta mrfId' });
  }
  console.log(`[LOGISTICA] SIMULACIÓN (v2.1): MRF ${mrfId} reportó 90%. Iniciando Asignación...`);
  try {
    const mockDepositos = [ { depositoId: "dep-001", usuarioId: "user-111" }, { depositoId: "dep-002", usuarioId: "user-222" }, { depositoId: "dep-003", usuarioId: "user-333" } ];
    const pesoEstimadoKg = 150.75; 
    const gemeloHash = "privado_sha256_de_ids_reciclador";
    const gemeloSignature = "privado_hmac_con_llave_secreta";
    const clasificacionAsignadoId = "clasif-sur-uuid-456"; 
    const mockCounter = 101; 
    const codigoBloque = `BL-${mrfId.toUpperCase()}-${mockCounter}`; 
    const nuevoBloque = {
      bloqueId: randomUUID(),
      codigo_bloque: codigoBloque, 
      mrf_id: mrfId,
      estado: 'sellado',
      tipo_asignacion: 'on_demand',
      clasificacion_id: clasificacionAsignadoId,
      peso_estimado_kg: pesoEstimadoKg,
      gemelo_hash: gemeloHash,
      gemelo_signature: gemeloSignature,
      ts_sellado: new Date().toISOString()
    };
    console.log(`[LOGISTICA] ALERTA (Clasificación ${clasificacionAsignadoId}): "Bloque ${codigoBloque} asignado."`);
    console.log(`[LOGISTICA] ALERTA (Transporte): "Nuevo Bloque ${codigoBloque}. Retiro: ${mrfId}. Entrega: ${clasificacionAsignadoId}."`);
    res.status(201).json({ status: 'ok', message: `Bloque ${codigoBloque} creado y asignado (Simulado v2.1)`, data: nuevoBloque });
  } catch (error) {
    console.error('[LOGISTICA] Error en notifyMrfFull:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};

// --- (NUEVO Y CORREGIDO V2) 4. Obtener Historial de Depósitos ---
// Endpoint: GET /api/v1/logistica/depositos/historial
const getHistorialDepositos = async (req, res) => {
  // const usuarioId = req.user.id; 
  console.log("[LOGISTICA] SIMULACIÓN: Petición recibida para getHistorialDepositos");

  try {
    // --- LÓGICA DE SIMULACIÓN (MODO SIMULATE_DB=true) ---
    
    // (CORRECCIÓN V2) Usamos 'padStart' (JavaScript) en lugar de 'padLeft' (Dart)
    const mockHistorial = Array.from({ length: 50 }, (v, index) => {
      return {
        depositoId: `sim-${index}`,
        // (LÍNEA CORREGIDA)
        codigo_barras: `780...${index.toString().padStart(2, '0')}`,
        estado: index % 2 == 0 ? 'finalizado' : 'en_transito',
        timestamp_inicio: new Date().toISOString()
      };
    });

    res.status(200).json({
      status: 'ok',
      message: 'Historial de depósitos cargado (Simulado)',
      data: mockHistorial
    });

  } catch (error) {
    // (Visión Ingeniero) Capturamos cualquier error interno
    console.error('[LOGISTICA] Error en getHistorialDepositos:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};


// --- EXPORTS ---
module.exports = {
  scanDeposito,
  confirmDeposito,
  notifyMrfFull,
  getHistorialDepositos,
};