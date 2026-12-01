import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft, Scissors, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ADMIN_PASSWORD } from '../lib/supabase';

interface AdminLoginProps {
  onLogin: () => void;
}

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        onLogin();
      } else {
        setError('Contraseña incorrecta');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 py-8 relative">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 30% 70%, rgba(233,69,96,0.15) 0%, transparent 50%)`
        }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-8 w-full max-w-md relative z-10"
      >
        <Link to="/" className="inline-flex items-center text-gold/70 hover:text-gold transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4 mr-1" /> Volver al inicio
        </Link>

        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-red-400 flex items-center justify-center">
            <Lock className="w-8 h-8 text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-white mb-2">Panel de Administración</h2>
        <p className="text-white/50 text-center text-sm mb-8">Ingresa la contraseña de administrador</p>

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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-white/70 text-sm mb-1 block">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent/50" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña de admin"
                className="input-dark w-full pl-10 pr-4 py-3 rounded-xl"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-base font-bold bg-gradient-to-r from-accent to-red-400 text-white hover:shadow-lg hover:shadow-accent/20 transition-all disabled:opacity-50"
          >
            {loading ? 'Verificando...' : 'Acceder al Panel'}
          </button>
        </form>

        <div className="mt-6 p-3 rounded-lg bg-white/5 border border-white/10">
          <p className="text-white/40 text-xs text-center">
            🔒 Acceso restringido solo al administrador de la barbería
          </p>
        </div>
      </motion.div>
    </div>
  );
}
