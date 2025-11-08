-- sql/V1_schema.sql
-- Plano Maestro v2 (Modelo Híbrido + ID Único + Rol Clasificación)

CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Especificaciones de Productos
CREATE TABLE producto_specs (
    codigo_barras TEXT PRIMARY KEY,
    producto_nombre TEXT NOT NULL,
    tipo_material TEXT NOT NULL, 
    peso_promedio_gr INT NOT NULL -- Clave para el peso_estimado
);

-- 2. Módulos Físicos de Reciclaje (MRF)
CREATE TABLE mrfs (
    mrf_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    ubicacion GEOGRAPHY(Point, 4326) NOT NULL,
    capacidad_max_kg NUMERIC(10, 2) NOT NULL,
    capacidad_actual_kg NUMERIC(10, 2) DEFAULT 0,
    estado TEXT NOT NULL DEFAULT 'operativo',
    
    -- (NUEVO) Contador para IDs de bloque únicos (MRFx01, MRFx02)
    bloque_counter INT NOT NULL DEFAULT 0
);
CREATE INDEX mrfs_ubicacion_idx ON mrfs USING GIST (ubicacion);

-- 3. Depósitos Individuales (Trazabilidad 1)
CREATE TABLE depositos (
    deposito_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL, 
    codigo_barras TEXT NOT NULL REFERENCES producto_specs(codigo_barras),
    mrf_id UUID REFERENCES mrfs(mrf_id),
    bloque_id UUID, 
    estado TEXT NOT NULL, -- 'en_transito', 'finalizado'
    timestamp_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(), 
    timestamp_deposito TIMESTAMPTZ 
);

-- 4. Bloques (La unidad de logística)
CREATE TABLE bloques (
    bloque_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_bloque TEXT NOT NULL UNIQUE, -- (NUEVO) Ej: 'BL-MRF01-101'
    mrf_id UUID NOT NULL REFERENCES mrfs(mrf_id),
    estado TEXT NOT NULL, -- 'sellado', 'reservado', 'retirado', 'entrega_pendiente', 'en_clasificacion', 'transferencia_pendiente', 'transporte_pendiente_transformacion', 'cerrado'
    tipo_asignacion TEXT NOT NULL DEFAULT 'on_demand',
    
    -- (NUEVO) Rol Clasificación asignado por la IA v2.1
    clasificacion_id UUID, 
    
    -- (Dato Público) El peso que hereda la cadena
    peso_estimado_kg NUMERIC(10, 2) NOT NULL,
    
    -- (NUEVO) El peso auditado por Clasificación
    peso_declarado_kg NUMERIC(10, 2), 
    
    -- (Dato Privado) Nuestro ledger inmutable (Ley REP)
    -- Contiene el JSON de los IDs de Reciclador. NO se hereda.
    gemelo_hash TEXT NOT NULL, 
    gemelo_signature TEXT NOT NULL, 
    
    -- Custodia
    transporte_reservado_id UUID, 
    transformador_asignado_id UUID,
    
    -- Timestamps de Trazabilidad
    ts_sellado TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ts_reserva TIMESTAMPTZ,
    ts_retiro TIMESTAMPTZ,
    ts_entrega_iniciada TIMESTAMPTZ,
    ts_clasificacion TIMESTAMPTZ, -- (NUEVO)
    ts_transferencia TIMESTAMPTZ,
    ts_cerrado TIMESTAMPTZ
);
CREATE INDEX bloques_estado_idx ON bloques(estado, tipo_asignacion);

-- 5. Transportes (El "Uber" de la logística)
CREATE TABLE transportes (
    transporte_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bloque_id UUID NOT NULL REFERENCES bloques(bloque_id),
    transportista_id UUID NOT NULL,
    tipo_transporte TEXT NOT NULL, -- 'retiro_mrf', 'transferencia_transformador'
    estado TEXT NOT NULL, 
    
    -- Datos de Huella de Carbono (Ingeniería)
    distancia_estimada_km NUMERIC(10, 2),
    distancia_real_km NUMERIC(10, 2),
    emission_factor NUMERIC(5, 2),
    huella_co2_kg NUMERIC(10, 2),
    
    ts_reserva TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Warnings (Auditoría de la Regla del 3%)
CREATE TABLE warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bloque_id UUID NOT NULL REFERENCES bloques(bloque_id),
    -- (NUEVO) ID del Rol Clasificación que reportó
    clasificacion_id UUID NOT NULL, 
    peso_estimado_kg NUMERIC(10, 2),
    peso_declarado_kg NUMERIC(10, 2),
    delta_porcentaje NUMERIC(5, 2),
    feedback_clasificacion TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Historial de llenado (Datos para la IA)
CREATE TABLE mrf_llenado_historico (
    historia_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mrf_id UUID NOT NULL REFERENCES mrfs(mrf_id),
    porcentaje_llenado INT NOT NULL, 
    timestamp_registro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_mrf_historia ON mrf_llenado_historico(mrf_id, timestamp_registro);

-- 8. Rutas Optimizadas (El resultado de la IA - Flujo Proactivo)
CREATE TABLE rutas_optimizadas (
    ruta_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transportista_id UUID NOT NULL, 
    fecha_programada DATE NOT NULL, 
    estado TEXT NOT NULL DEFAULT 'pendiente',
    mrf_paradas_ids UUID[] NOT NULL,
    
    -- Métricas de IA (Factor de Amortización)
    km_estimados NUMERIC(10, 2) NOT NULL,
    kg_estimados_recoger NUMERIC(10, 2) NOT NULL,
    fa_estimado NUMERIC(10, 2) NOT NULL, 

    -- Métricas Reales (para reentrenar la IA)
    km_reales NUMERIC(10, 2),
    kg_reales_recogidos NUMERIC(10, 2),
    fa_real NUMERIC(10, 2),
    
    ts_creacion TIMESTAMPTZ DEFAULT NOW(),
    ts_completada TIMESTAMPTZ
);
CREATE INDEX idx_rutas_transportista_fecha ON rutas_optimizadas(transportista_id, fecha_programada);