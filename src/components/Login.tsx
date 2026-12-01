import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Lock, ArrowLeft, Scissors, AlertCircle, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, Cliente } from '../lib/supabase';

interface LoginProps {
  onLogin: (user: Cliente) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [telefono, setTelefono] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [regNombre, setRegNombre] = useState('');
  const [regTelefono, setRegTelefono] = useState('');
  const [regClave, setRegClave] = useState('');
  const [regClaveConfirm, setRegClaveConfirm] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: fetchError } = await supabase
        .from('clientes')
        .select('*')
        .eq('telefono', telefono)
        .eq('clave', clave)
        .single();

      if (fetchError || !data) {
        setError('Teléfono o clave incorrectos. Verifica tus datos.');
      } else {
        onLogin(data as Cliente);
      }
    } catch (err) {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (regClave !== regClaveConfirm) {
      setRegError('Las claves no coinciden');
      return;
    }
    if (regClave.length < 4) {
      setRegError('La clave debe tener al menos 4 caracteres');
      return;
    }
    if (!regNombre.trim()) {
      setRegError('Ingresa tu nombre');
      return;
    }

    setLoading(true);
    try {
      // Verificar si ya existe
      const { data: existing } = await supabase
        .from('clientes')
        .select('id')
        .eq('telefono', regTelefono)
        .single();

      if (existing) {
        setRegError('Este número de teléfono ya está registrado');
        setLoading(false);
        return;
      }

      const { data, error: insertError } = await supabase
        .from('clientes')
        .insert([{
          nombre: regNombre.trim(),
          telefono: regTelefono,
          clave: regClave
        }])
        .select()
        .single();

      if (insertError) {
        setRegError('Error al registrar. Intenta nuevamente.');
      } else {
        setRegSuccess('¡Registro exitoso! Ya puedes iniciar sesión.');
        setTimeout(() => {
          setShowRegister(false);
          setTelefono(regTelefono);
          setClave(regClave);
        }, 1500);
      }
    } catch (err) {
      setRegError('Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 py-8 relative">
      {/* Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, rgba(212,165,116,0.15) 0%, transparent 50%)`
        }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass rounded-2xl p-8 w-full max-w-md relative z-10"
      >
        {/* Back button */}
        <Link to="/" className="inline-flex items-center text-gold/70 hover:text-gold transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4 mr-1" /> Volver al inicio
        </Link>

        {/* Logo */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
            <Scissors className="w-8 h-8 text-dark" />
          </div>
        </div>

        {!showRegister ? (
          <>
            <h2 className="text-2xl font-bold text-center text-gold-gradient mb-2">Iniciar Sesión</h2>
            <p className="text-white/50 text-center text-sm mb-8">Ingresa tus datos para reservar un turno</p>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 flex items-center gap-2 text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-white/70 text-sm mb-1 block">Teléfono</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/50" />
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="Ej: 1123456789"
                    className="input-dark w-full pl-10 pr-4 py-3 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-white/70 text-sm mb-1 block">Clave</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/50" />
                  <input
                    type="password"
                    value={clave}
                    onChange={(e) => setClave(e.target.value)}
                    placeholder="Tu clave secreta"
                    className="input-dark w-full pl-10 pr-4 py-3 rounded-xl"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full py-3 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verificando...' : 'Ingresar'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setShowRegister(true)}
                className="text-gold/70 hover:text-gold text-sm transition-colors inline-flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" /> ¿No tienes cuenta? Regístrate
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-center text-gold-gradient mb-2">Registro</h2>
            <p className="text-white/50 text-center text-sm mb-6">Crea tu cuenta para reservar turnos</p>

            {regError && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 flex items-center gap-2 text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {regError}
              </motion.div>
            )}

            {regSuccess && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 mb-4 text-emerald-400 text-sm"
              >
                {regSuccess}
              </motion.div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-white/70 text-sm mb-1 block">Nombre completo</label>
                <input
                  type="text"
                  value={regNombre}
                  onChange={(e) => setRegNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="input-dark w-full px-4 py-3 rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="text-white/70 text-sm mb-1 block">Teléfono</label>
                <input
                  type="tel"
                  value={regTelefono}
                  onChange={(e) => setRegTelefono(e.target.value)}
                  placeholder="Ej: 1123456789"
                  className="input-dark w-full px-4 py-3 rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="text-white/70 text-sm mb-1 block">Clave</label>
                <input
                  type="password"
                  value={regClave}
                  onChange={(e) => setRegClave(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="input-dark w-full px-4 py-3 rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="text-white/70 text-sm mb-1 block">Confirmar clave</label>
                <input
                  type="password"
                  value={regClaveConfirm}
                  onChange={(e) => setRegClaveConfirm(e.target.value)}
                  placeholder="Repite tu clave"
                  className="input-dark w-full px-4 py-3 rounded-xl"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full py-3 rounded-xl text-base disabled:opacity-50"
              >
                {loading ? 'Registrando...' : 'Crear cuenta'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => { setShowRegister(false); setRegError(''); setRegSuccess(''); }}
                className="text-gold/70 hover:text-gold text-sm transition-colors"
              >
                ← Volver al login
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
