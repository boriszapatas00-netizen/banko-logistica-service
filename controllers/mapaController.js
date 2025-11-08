// controllers/mapaController.js
const db = require('../db/db');

// Esta función será llamada por la ruta
const getMapaOportunidad = async (req, res) => {
  console.log('[LOGISTICA] Petición recibida para: getMapaOportunidad');
  
  try {
    // --- SIMULACIÓN (MODO SIMULATE_DB=true) ---
    // Cuando conectemos la DB, esta será una consulta real:
    // const { rows } = await db.query("SELECT mrf_id, nombre, ubicacion, estado FROM mrfs WHERE estado = 'operativo' OR estado = 'lleno'");
    
    // Por ahora, devolvemos datos falsos (mocks)
    const mockData = {
      mrfs: [
        { mrf_id: "uuid-mrf-01", nombre: "MRF Centro", ubicacion: { lat: -33.45694, lon: -70.64827 }, estado: "operativo" },
        { mrf_id: "uuid-mrf-02", nombre: "MRF Providencia", ubicacion: { lat: -33.4310, lon: -70.6012 }, estado: "lleno" },
      ],
      bloques_on_demand: [
        { bloque_id: "uuid-bloque-01", mrf_id: "uuid-mrf-02", peso_estimado_kg: 50.5, tipo_material: "PET" }
      ]
    };
    
    res.status(200).json({
      status: 'ok',
      message: 'Mapa de oportunidad cargado (Datos Simulados)',
      data: mockData
    });

  } catch (error) {
    console.error('[LOGISTICA] Error en getMapaOportunidad:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
};

module.exports = {
  getMapaOportunidad,
};