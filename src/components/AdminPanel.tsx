import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogOut, Calendar, Users, Lock, Search, Plus, Check, X,
  BarChart3, ChevronLeft, ChevronRight, AlertTriangle, UserPlus,
  Clock, Trash2, CheckCircle, Filter
} from 'lucide-react';
import { supabase, Cliente, Turno, DiaBloqueado, HORARIOS_DISPONIBLES } from '../lib/supabase';
import { formatDateShort, getStatusColor, getStatusLabel, getTurnoStatus } from '../lib/utils';
import { format, isToday, parseISO, startOfDay, isBefore } from 'date-fns';
import { es } from 'date-fns/locale';

interface AdminPanelProps {
  onLogout: () => void;
}

type FilterType = 'hoy' | 'mes' | 'todos';

export default function AdminPanel({ onLogout }: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState<'turnos' | 'clientes' | 'bloquear'>('turnos');
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [blockedDays, setBlockedDays] = useState<DiaBloqueado[]>([]);
  const [filter, setFilter] = useState<FilterType>('hoy');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Modal state
  const [showClientModal, setShowClientModal] = useState(false);
  const [newClient, setNewClient] = useState({ nombre: '', telefono: '', clave: '' });
  
  // Block day state
  const [blockDate, setBlockDate] = useState('');
  const [blockMotivo, setBlockMotivo] = useState('');

  useEffect(() => {
    loadAll();
  }, [filter]);

  const loadAll = async () => {
    await Promise.all([loadTurnos(), loadClientes(), loadBlockedDays()]);
  };

  const loadTurnos = async () => {
    let query = supabase
      .from('turnos')
      .select('*, clientes(*)')
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });

    if (filter === 'hoy') {
      const today = format(new Date(), 'yyyy-MM-dd');
      query = query.eq('fecha', today);
    } else if (filter === 'mes') {
      const monthStart = format(new Date(), 'yyyy-MM-01');
      const monthEnd = format(new Date(), 'yyyy-MM-31');
      query = query.gte('fecha', monthStart).lte('fecha', monthEnd);
    }

    const { data } = await query;
    if (data) setTurnos(data);
  };

  const loadClientes = async () => {
    const { data } = await supabase
      .from('clientes')
      .select('*')
      .order('nombre');
    if (data) setClientes(data);
  };

  const loadBlockedDays = async () => {
    const { data } = await supabase
      .from('dias_bloqueados')
      .select('*')
      .gte('fecha', format(new Date(), 'yyyy-MM-dd'))
      .order('fecha');
    if (data) setBlockedDays(data);
  };

  const handleUpdateStatus = async (turnoId: string, newStatus: 'completado' | 'eliminado') => {
    setLoading(true);
    const { error } = await supabase
      .from('turnos')
      .update({ estado: newStatus })
      .eq('id', turnoId);

    if (!error) {
      setMessage({ type: 'success', text: `Turno ${newStatus === 'completado' ? 'completado' : 'cancelado'} correctamente` });
      loadTurnos();
    } else {
      setMessage({ type: 'error', text: 'Error al actualizar el turno' });
    }
    setLoading(false);
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.nombre || !newClient.telefono || !newClient.clave) return;

    setLoading(true);
    const { error } = await supabase
      .from('clientes')
      .insert([newClient]);

    if (!error) {
      setMessage({ type: 'success', text: 'Cliente registrado exitosamente' });
      setNewClient({ nombre: '', telefono: '', clave: '' });
      setShowClientModal(false);
      loadClientes();
    } else {
      setMessage({ type: 'error', text: 'Error al registrar el cliente' });
    }
    setLoading(false);
  };

  const handleBlockDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate) return;

    setLoading(true);
    
    // Verificar si hay turnos pendientes para ese día
    const { data: turnosPendientes } = await supabase
      .from('turnos')
      .select('id')
      .eq('fecha', blockDate)
      .eq('estado', 'pendiente');

    if (turnosPendientes && turnosPendientes.length > 0) {
      setMessage({ type: 'error', text: `No se puede bloquear: hay ${turnosPendientes.length} turno(s) pendiente(s) para esa fecha` });
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('dias_bloqueados')
      .insert([{ fecha: blockDate, motivo: blockMotivo || 'No laborable' }]);

    if (!error) {
      setMessage({ type: 'success', text: 'Día bloqueado correctamente' });
      setBlockDate('');
      setBlockMotivo('');
      loadBlockedDays();
    } else {
      setMessage({ type: 'error', text: 'Error al bloquear el día' });
    }
    setLoading(false);
  };

  const handleUnblockDay = async (id: string) => {
    setLoading(true);
    const { error } = await supabase
      .from('dias_bloqueados')
      .delete()
      .eq('id', id);

    if (!error) {
      setMessage({ type: 'success', text: 'Día desbloqueado' });
      loadBlockedDays();
    }
    setLoading(false);
  };

  const filteredClientes = clientes.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.telefono.includes(searchTerm)
  );

  const todayCount = turnos.filter(t => t.estado === 'completado').length;
  const pendingCount = turnos.filter(t => t.estado === 'pendiente').length;

  return (
    <div className="min-h-screen bg-dark pb-20">
      {/* Header */}
      <header className="glass-dark sticky top-0 z-50 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-red-400 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Panel Admin</p>
              <p className="text-white/50 text-xs">Barber Shop Roberto</p>
            </div>
          </div>
          <button onClick={onLogout} className="text-white/50 hover:text-accent transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-5xl mx-auto px-4 mt-4"
          >
            <div className={`rounded-lg p-3 flex items-center gap-2 text-sm ${
              message.type === 'success' 
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
                : 'bg-red-500/10 border border-red-500/30 text-red-400'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {message.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex gap-2 bg-surface rounded-xl p-1">
          <button
            onClick={() => setActiveSection('turnos')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeSection === 'turnos' ? 'bg-gold text-dark' : 'text-white/60 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-1" /> Turnos
          </button>
          <button
            onClick={() => setActiveSection('clientes')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeSection === 'clientes' ? 'bg-gold text-dark' : 'text-white/60 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 inline mr-1" /> Clientes
          </button>
          <button
            onClick={() => setActiveSection('bloquear')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeSection === 'bloquear' ? 'bg-gold text-dark' : 'text-white/60 hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4 inline mr-1" /> Bloquear
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        {activeSection === 'turnos' && (
          <TurnosSection
            turnos={turnos}
            filter={filter}
            setFilter={setFilter}
            onUpdateStatus={handleUpdateStatus}
            loading={loading}
            todayCount={todayCount}
            pendingCount={pendingCount}
          />
        )}
        {activeSection === 'clientes' && (
          <ClientesSection
            clientes={filteredClientes}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            showClientModal={showClientModal}
            setShowClientModal={setShowClientModal}
            newClient={newClient}
            setNewClient={setNewClient}
            onAddClient={handleAddClient}
            loading={loading}
          />
        )}
        {activeSection === 'bloquear' && (
          <BloquearSection
            blockedDays={blockedDays}
            blockDate={blockDate}
            setBlockDate={setBlockDate}
            blockMotivo={blockMotivo}
            setBlockMotivo={setBlockMotivo}
            onBlock={handleBlockDay}
            onUnblock={handleUnblockDay}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}

// Turnos Section
function TurnosSection({ turnos, filter, setFilter, onUpdateStatus, loading, todayCount, pendingCount }: any) {
  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-gold">{todayCount}</p>
          <p className="text-white/50 text-xs">Completados</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-amber-400">{pendingCount}</p>
          <p className="text-white/50 text-xs">Pendientes</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-white/40" />
        {(['hoy', 'mes', 'todos'] as FilterType[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === f ? 'bg-gold/20 text-gold border border-gold/30' : 'text-white/50 hover:text-white border border-transparent'
            }`}
          >
            {f === 'hoy' ? 'Hoy' : f === 'mes' ? 'Este Mes' : 'Todos'}
          </button>
        ))}
      </div>

      {/* Turnos list */}
      {turnos.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-white/20 mx-auto mb-3" />
          <p className="text-white/50">No hay turnos para mostrar</p>
        </div>
      ) : (
        <div className="space-y-2">
          {turnos.map((turno: any, idx: number) => {
            const isTodayTurno = isToday(parseISO(turno.fecha));
            return (
              <motion.div
                key={turno.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`glass rounded-xl p-3 flex items-center justify-between ${
                  isTodayTurno ? 'border-amber-500/30 bg-amber-500/5' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center ${
                    isTodayTurno ? 'bg-amber-500/20' : 'bg-gold/10'
                  }`}>
                    <span className={`text-xs font-bold ${isTodayTurno ? 'text-amber-400' : 'text-gold'}`}>
                      {format(parseISO(turno.fecha), 'dd')}
                    </span>
                    <span className="text-[9px] text-white/40">
                      {format(parseISO(turno.fecha), 'MMM', { locale: es })}
                    </span>
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">
                      {turno.clientes?.nombre || 'Cliente'}
                    </p>
                    <p className="text-white/50 text-xs flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {turno.hora} — {turno.clientes?.telefono || ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${getStatusColor(turno.estado === 'pendiente' ? getTurnoStatus(turno.fecha) : turno.estado)}`}>
                    {turno.estado === 'pendiente' ? getStatusLabel(getTurnoStatus(turno.fecha)) : getStatusLabel(turno.estado)}
                  </span>
                  {turno.estado === 'pendiente' && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => onUpdateStatus(turno.id, 'completado')}
                        disabled={loading}
                        className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                        title="Marcar completado"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onUpdateStatus(turno.id, 'eliminado')}
                        disabled={loading}
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                        title="Cancelar turno"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Clientes Section
function ClientesSection({ clientes, searchTerm, setSearchTerm, showClientModal, setShowClientModal, newClient, setNewClient, onAddClient, loading }: any) {
  return (
    <div className="space-y-4">
      {/* Search + Add */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar cliente..."
            className="input-dark w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
          />
        </div>
        <button
          onClick={() => setShowClientModal(true)}
          className="btn-gold px-4 py-2.5 rounded-xl flex items-center gap-1 text-sm"
        >
          <Plus className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {/* Client list */}
      <div className="space-y-2">
        {clientes.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/50">No hay clientes registrados</p>
          </div>
        ) : (
          clientes.map((cliente: Cliente, idx: number) => (
            <motion.div
              key={cliente.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="glass rounded-xl p-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
                  <span className="text-gold font-bold text-sm">{cliente.nombre[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{cliente.nombre}</p>
                  <p className="text-white/50 text-xs">{cliente.telefono}</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Client Modal */}
      <AnimatePresence>
        {showClientModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowClientModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-2xl p-6 w-full max-w-md"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-gold" /> Nuevo Cliente
                </h3>
                <button onClick={() => setShowClientModal(false)} className="text-white/50 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={onAddClient} className="space-y-3">
                <div>
                  <label className="text-white/70 text-xs mb-1 block">Nombre</label>
                  <input
                    type="text"
                    value={newClient.nombre}
                    onChange={(e) => setNewClient({ ...newClient, nombre: e.target.value })}
                    placeholder="Nombre del cliente"
                    className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/70 text-xs mb-1 block">Teléfono</label>
                  <input
                    type="tel"
                    value={newClient.telefono}
                    onChange={(e) => setNewClient({ ...newClient, telefono: e.target.value })}
                    placeholder="Número de teléfono"
                    className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/70 text-xs mb-1 block">Clave</label>
                  <input
                    type="text"
                    value={newClient.clave}
                    onChange={(e) => setNewClient({ ...newClient, clave: e.target.value })}
                    placeholder="Clave de acceso"
                    className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gold w-full py-3 rounded-xl text-sm font-bold disabled:opacity-50"
                >
                  {loading ? 'Registrando...' : 'Registrar Cliente'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Bloquear Section
function BloquearSection({ blockedDays, blockDate, setBlockDate, blockMotivo, setBlockMotivo, onBlock, onUnblock, loading }: any) {
  return (
    <div className="space-y-6">
      {/* Block form */}
      <div className="glass rounded-xl p-5">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-accent" /> Bloquear Día
        </h3>
        <form onSubmit={onBlock} className="space-y-3">
          <div>
            <label className="text-white/70 text-xs mb-1 block">Fecha</label>
            <input
              type="date"
              value={blockDate}
              onChange={(e) => setBlockDate(e.target.value)}
              min={format(new Date(), 'yyyy-MM-dd')}
              className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
              required
            />
          </div>
          <div>
            <label className="text-white/70 text-xs mb-1 block">Motivo (opcional)</label>
            <input
              type="text"
              value={blockMotivo}
              onChange={(e) => setBlockMotivo(e.target.value)}
              placeholder="Ej: Vacaciones, Feriado..."
              className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-accent to-red-400 text-white hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Bloqueando...' : 'Bloquear Día'}
          </button>
        </form>
      </div>

      {/* Blocked days list */}
      <div className="glass rounded-xl p-5">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gold" /> Días Bloqueados
        </h3>
        {blockedDays.length === 0 ? (
          <p className="text-white/40 text-sm text-center py-4">No hay días bloqueados</p>
        ) : (
          <div className="space-y-2">
            {blockedDays.map((dia: DiaBloqueado) => (
              <div key={dia.id} className="flex items-center justify-between bg-red-500/5 border border-red-500/20 rounded-lg p-3">
                <div>
                  <p className="text-white text-sm font-medium">{formatDateShort(dia.fecha)}</p>
                  <p className="text-white/50 text-xs">{dia.motivo}</p>
                </div>
                <button
                  onClick={() => onUnblock(dia.id)}
                  disabled={loading}
                  className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                  title="Desbloquear"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
