// Archivo: controllers/mapaController.js
// (Servicio de Logística - Node.js)

const db = require('../db/db'); // Asumimos conexión a Neon DB
const axios = require('axios'); // Cliente HTTP para llamar a la IA

// --- URL del Microservicio de IA ---
// (Usamos variables de entorno. Si corre local, será 'http://localhost:5000')
const IA_PREDICTIVA_URL = process.env.IA_SERVICE_URL || 'http://localhost:5000';

/**
 * Controlador para obtener el estado del mapa de oportunidades (MRFs)
 * (Este es el endpoint que consumirá la app Flutter del Rol 1)
 */
exports.getMapaOportunidades = async (req, res) => {
    try {
        // 1. Obtener todos los MRFs desde nuestra DB (Neon)
        // (Simulación de consulta a DB)
        const mrf_ids = ['mrf-001', 'mrf-002', 'mrf-003'];
        const mrf_data_db = [
            { mrf_id: 'mrf-001', lat: -33.4314, lng: -70.6091, current_fill_level: 0.65, tipo: 'PET' },
            { mrf_id: 'mrf-002', lat: -33.4475, lng: -70.6508, current_fill_level: 0.95, tipo: 'Aluminio' }, // (Casi lleno)
            { mrf_id: 'mrf-003', lat: -33.4130, lng: -70.5694, current_fill_level: 0.30, tipo: 'Vidrio' },
        ];

        // 2. Enriquecer los datos con la IA Predictiva
        const mrfDataEnriquecida = [];

        for (const mrf of mrf_data_db) {
            let prediccionHoras = null;
            
            if (mrf.current_fill_level < 0.90) {
                try {
                    // --- ¡LLAMADA A LA IA (Python)! ---
                    // Este servicio Node.js llama al servicio Python/Flask
                    const responseIA = await axios.post(
                        `${IA_PREDICTIVA_URL}/predict/mrf-fill-time`, 
                        {
                            mrf_id: mrf.mrf_id,
                            current_fill_level: mrf.current_fill_level
                        }
                    );
                    prediccionHoras = responseIA.data.predicted_hours_remaining;
                    // --- FIN DE LLAMADA A LA IA ---

                } catch (ai_error) {
                    // Si el servicio de IA falla, continuamos sin la predicción
                    console.error(`Error al contactar 06_ia_predictiva_engine para ${mrf.mrf_id}: ${ai_error.message}`);
                    prediccionHoras = -1; // (Indica error de predicción)
                }
            }

            // 3. Determinar el estado (Lógica V6)
            let estado = (mrf.current_fill_level >= 0.90) ? 'lleno' : 'operativo';
            
            mrfDataEnriquecida.push({
                id: mrf.mrf_id,
                nombre: `MRF ${mrf.mrf_id} (${mrf.tipo})`,
                latitud: mrf.lat,
                longitud: mrf.lng,
                estado: estado,
                tipoResiduo: mrf.tipo,
                // El dato clave de la IA:
                horas_prediccion_llenado: prediccionHoras 
            });
        }

        // 4. Enviar la data enriquecida al Frontend (App Flutter)
        res.status(200).json(mrfDataEnriquecida);

    } catch (error) {
        res.status(500).json({ success: false, message: 'Error interno del servidor de logística', error: error.message });
    }
};