-- ============================================
-- Barber Shop Roberto - Schema para Supabase
-- ============================================
-- Ejecuta este SQL en el SQL Editor de Supabase
-- para crear las tablas necesarias.

-- Tabla de Clientes
CREATE TABLE clientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  telefono TEXT NOT NULL UNIQUE,
  clave TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de Turnos
CREATE TABLE turnos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  hora TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'completado', 'eliminado')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de Días Bloqueados
CREATE TABLE dias_bloqueados (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fecha DATE NOT NULL UNIQUE,
  motivo TEXT DEFAULT 'No laborable',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ÍNDICES para mejor rendimiento
-- ============================================
CREATE INDEX idx_turnos_cliente ON turnos(cliente_id);
CREATE INDEX idx_turnos_fecha ON turnos(fecha);
CREATE INDEX idx_turnos_estado ON turnos(estado);
CREATE INDEX idx_turnos_fecha_estado ON turnos(fecha, estado);
CREATE INDEX idx_dias_bloqueados_fecha ON dias_bloqueados(fecha);
CREATE INDEX idx_clientes_telefono ON clientes(telefono);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
-- Habilitar RLS en todas las tablas
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE turnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE dias_bloqueados ENABLE ROW LEVEL SECURITY;

-- Políticas para clientes: permitir todo desde el cliente
-- (En producción, usar autenticación de Supabase para mayor seguridad)
CREATE POLICY "Permitir todo para clientes" ON clientes
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir todo para turnos" ON turnos
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir todo para días bloqueados" ON dias_bloqueados
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- DATOS DE EJEMPLO (opcional)
-- ============================================
-- INSERT INTO clientes (nombre, telefono, clave) VALUES
--   ('Juan Pérez', '1123456789', '1234'),
--   ('María García', '1198765432', '5678');

-- ============================================
-- NOTAS IMPORTANTES:
-- ============================================
-- 1. Ejecutar este script en: Supabase Dashboard > SQL Editor
-- 2. Las políticas RLS están abiertas para desarrollo.
--    Para producción, implementar autenticación real.
-- 3. La contraseña del admin (barber2024) está en el frontend.
--    Para producción, mover a una Edge Function de Supabase.
-- 4. Actualizar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
--    en las variables de entorno del proyecto.
