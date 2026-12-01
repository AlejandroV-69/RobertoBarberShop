import { motion } from 'framer-motion';
import { Scissors, Calendar, Clock, Shield, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(212,165,116,0.1) 35px, rgba(212,165,116,0.1) 36px)`
        }} />
      </div>

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', duration: 1 }}
          className="mb-8"
        >
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center shadow-2xl animate-pulse-gold">
            <Scissors className="w-14 h-14 text-dark" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-4xl md:text-6xl font-bold text-center mb-3"
        >
          <span className="text-gold-gradient">Barber Shop</span>
        </motion.h1>
        
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-2xl md:text-3xl font-light text-white/80 text-center mb-2"
        >
          Roberto
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="text-white/50 text-center max-w-md mb-10 text-sm md:text-base"
        >
          Tu estilo, nuestra pasión. Reserva tu turno de forma rápida y sencilla.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 mb-16"
        >
          <Link to="/login" className="btn-gold px-8 py-4 rounded-xl text-lg font-bold text-center">
            Reservar Turno
          </Link>
          <Link to="/admin" className="btn-outline-gold px-8 py-4 rounded-xl text-lg font-semibold text-center">
            Panel Admin
          </Link>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl w-full"
        >
          <FeatureCard icon={<Calendar className="w-6 h-6" />} title="Reserva Fácil" desc="Elige fecha y hora en segundos" />
          <FeatureCard icon={<Clock className="w-6 h-6" />} title="Horarios en Tiempo Real" desc="Consulta disponibilidad al instante" />
          <FeatureCard icon={<Shield className="w-6 h-6" />} title="Seguro" desc="Tus datos protegidos con Supabase" />
          <FeatureCard icon={<Smartphone className="w-6 h-6" />} title="PWA" desc="Instálalo como app en tu celular" />
        </motion.div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center py-6 text-white/30 text-xs">
        © 2024 Barber Shop Roberto — Sistema de Gestión y Reservas
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="glass rounded-xl p-5 text-center hover:border-gold/40 transition-all duration-300 hover:-translate-y-1">
      <div className="text-gold mb-3 flex justify-center">{icon}</div>
      <h3 className="text-white font-semibold text-sm mb-1">{title}</h3>
      <p className="text-white/50 text-xs">{desc}</p>
    </div>
  );
}
