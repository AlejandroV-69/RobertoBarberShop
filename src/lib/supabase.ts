import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase - Reemplaza con tus credenciales reales
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tu-proyecto.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'tu-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos de la base de datos
export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  clave: string;
  created_at: string;
}

export interface Turno {
  id: string;
  cliente_id: string;
  fecha: string;
  hora: string;
  estado: 'pendiente' | 'completado' | 'eliminado';
  created_at: string;
  clientes?: Cliente;
}

export interface DiaBloqueado {
  id: string;
  fecha: string;
  motivo: string;
  created_at: string;
}

// Horarios disponibles de la barbería
export const HORARIOS_DISPONIBLES = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30'
];

// Contraseña del administrador
export const ADMIN_PASSWORD = 'barber2024';
