import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogOut, Calendar, Clock, Scissors, ChevronLeft, ChevronRight, 
  CheckCircle, XCircle, AlertTriangle, User, CalendarDays
} from 'lucide-react';
import { supabase, Cliente, Turno, HORARIOS_DISPONIBLES } from '../lib/supabase';
import { formatDate, formatDateShort, getTurnoStatus, getStatusColor, getStatusLabel, isDateSelectable } from '../lib/utils';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, parseISO, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

interface ClientDashboardProps {
  user: Cliente;
  onLogout: () => void;
}

export default function ClientDashboard({ user, onLogout }: ClientDashboardProps) {
  const [activeTab, setActiveTab] = useState<'reservar' | 'mis-turnos'>('mis-turnos');
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [occupiedSlots, setOccupiedSlots] = useState<string[]>([]);
  const [blockedDays, setBlockedDays] = useState<string[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadTurnos();
    loadBlockedDays();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadOccupiedSlots();
    }
  }, [selectedDate]);

  const loadTurnos = async () => {
    const { data } = await supabase
      .from('turnos')
      .select('*')
      .eq('cliente_id', user.id)
      .neq('estado', 'eliminado')
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });
    
    if (data) setTurnos(data);
  };

  const loadBlockedDays = async () => {
    const { data } = await supabase
      .from('dias_bloqueados')
      .select('fecha')
      .gte('fecha', format(new Date(), 'yyyy-MM-dd'));
    
    if (data) setBlockedDays(data.map(d => d.fecha));
  };

  const loadOccupiedSlots = async () => {
    if (!selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const { data } = await supabase
      .from('turnos')
      .select('hora')
      .eq('fecha', dateStr)
      .eq('estado', 'pendiente');
    
    if (data) setOccupiedSlots(data.map(d => d.hora));
  };

  const handleReserve = async () => {
    if (!selectedDate || !selectedTime) return;
    setLoading(true);
    setMessage(null);

    const dateStr = format(selectedDate, 'yyyy-MM-dd');

    try {
      const { error } = await supabase
        .from('turnos')
        .insert([{
          cliente_id: user.id,
          fecha: dateStr,
          hora: selectedTime,
          estado: 'pendiente'
        }]);

      if (error) {
        setMessage({ type: 'error', text: 'Error al reservar. La hora puede haber sido tomada.' });
      } else {
        setMessage({ type: 'success', text: '¡Turno reservado con éxito!' });
        setSelectedDate(null);
        setSelectedTime(null);
        loadTurnos();
        loadOccupiedSlots();
      }
    } catch {
      setMessage({ type: 'error', text: 'Error de conexión.' });
    }
    setLoading(false);
  };

  const handleCancel = async (turnoId: string) => {
    setLoading(true);
    const { error } = await supabase
      .from('turnos')
      .update({ estado: 'eliminado' })
      .eq('id', turnoId);

    if (!error) {
      setMessage({ type: 'success', text: 'Turno cancelado correctamente.' });
      loadTurnos();
    } else {
      setMessage({ type: 'error', text: 'Error al cancelar el turno.' });
    }
    setLoading(false);
  };

  // Calendar helpers
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart) === 0 ? 6 : getDay(monthStart) - 1;

  const isDayBlocked = (date: Date) => {
    return blockedDays.includes(format(date, 'yyyy-MM-dd'));
  };

  const isDayFull = async (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const { data } = await supabase
      .from('turnos')
      .select('id')
      .eq('fecha', dateStr)
      .eq('estado', 'pendiente');
    return data && data.length >= HORARIOS_DISPONIBLES.length;
  };

  return (
    <div className="min-h-screen bg-dark pb-20">
      {/* Header */}
      <header className="glass-dark sticky top-0 z-50 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
              <Scissors className="w-5 h-5 text-dark" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Hola, {user.nombre}</p>
              <p className="text-white/50 text-xs">{user.telefono}</p>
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
            className={`max-w-4xl mx-auto px-4 mt-4`}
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

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        <div className="flex gap-2 bg-surface rounded-xl p-1">
          <button
            onClick={() => setActiveTab('mis-turnos')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'mis-turnos' ? 'bg-gold text-dark' : 'text-white/60 hover:text-white'
            }`}
          >
            <CalendarDays className="w-4 h-4 inline mr-1" /> Mis Turnos
          </button>
          <button
            onClick={() => setActiveTab('reservar')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'reservar' ? 'bg-gold text-dark' : 'text-white/60 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-1" /> Reservar
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        {activeTab === 'mis-turnos' ? (
          <MisTurnosTab turnos={turnos} onCancel={handleCancel} loading={loading} />
        ) : (
          <ReservarTab
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            selectedTime={selectedTime}
            setSelectedTime={setSelectedTime}
            occupiedSlots={occupiedSlots}
            blockedDays={blockedDays}
            currentMonth={currentMonth}
            setCurrentMonth={setCurrentMonth}
            monthStart={monthStart}
            monthEnd={monthEnd}
            daysInMonth={daysInMonth}
            startPadding={startPadding}
            isDayBlocked={isDayBlocked}
            onReserve={handleReserve}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}

// Mis Turnos Tab
function MisTurnosTab({ turnos, onCancel, loading }: { turnos: Turno[]; onCancel: (id: string) => void; loading: boolean }) {
  if (turnos.length === 0) {
    return (
      <div className="text-center py-16">
        <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
        <p className="text-white/50 text-lg">No tienes turnos activos</p>
        <p className="text-white/30 text-sm mt-1">Ve a la pestaña "Reservar" para agendar uno</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {turnos.map((turno, idx) => {
        const status = getTurnoStatus(turno.fecha);
        return (
          <motion.div
            key={turno.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass rounded-xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gold/10 flex flex-col items-center justify-center">
                <span className="text-gold text-xs font-bold">{format(parseISO(turno.fecha), 'dd')}</span>
                <span className="text-gold/60 text-[10px]">{format(parseISO(turno.fecha), 'MMM', { locale: es })}</span>
              </div>
              <div>
                <p className="text-white font-medium text-sm">{formatDateShort(turno.fecha)}</p>
                <p className="text-white/50 text-xs flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {turno.hora} hs
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-md text-xs font-medium border ${getStatusColor(status)}`}>
                {getStatusLabel(status)}
              </span>
              {status !== 'vencido' && (
                <button
                  onClick={() => onCancel(turno.id)}
                  disabled={loading}
                  className="text-accent/70 hover:text-accent transition-colors p-1"
                  title="Cancelar turno"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// Reservar Tab
function ReservarTab({
  selectedDate, setSelectedDate, selectedTime, setSelectedTime,
  occupiedSlots, blockedDays, currentMonth, setCurrentMonth,
  daysInMonth, startPadding, isDayBlocked, onReserve, loading
}: any) {
  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(addDays(currentMonth, -30))}
            className="p-2 rounded-lg hover:bg-white/5 text-white/60 hover:text-gold transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="text-white font-semibold capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: es })}
          </h3>
          <button
            onClick={() => setCurrentMonth(addDays(currentMonth, 30))}
            className="p-2 rounded-lg hover:bg-white/5 text-white/60 hover:text-gold transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Week days header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-white/40 text-xs font-medium py-1">{day}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startPadding }).map((_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {daysInMonth.map((day: Date) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const selectable = isDateSelectable(day);
            const blocked = isDayBlocked(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);

            return (
              <button
                key={dateStr}
                onClick={() => {
                  if (selectable && !blocked) {
                    setSelectedDate(day);
                    setSelectedTime(null);
                  }
                }}
                disabled={!selectable || blocked}
                className={`calendar-day w-full aspect-square rounded-lg flex items-center justify-center text-sm border border-transparent ${
                  isSelected ? 'selected' : ''
                } ${blocked ? 'blocked' : ''} ${!selectable && !blocked ? 'opacity-30' : ''}`}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time slots */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-4"
        >
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-gold" />
            Horarios disponibles — {formatDateShort(selectedDate)}
          </h3>
          
          {blockedDays.includes(format(selectedDate, 'yyyy-MM-dd')) ? (
            <div className="text-center py-6">
              <AlertTriangle className="w-10 h-10 text-accent mx-auto mb-2" />
              <p className="text-accent font-medium">Día no laborable</p>
              <p className="text-white/50 text-sm">El barbero no atiende este día</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {HORARIOS_DISPONIBLES.map(time => {
                  const isOccupied = occupiedSlots.includes(time);
                  const isSelected = selectedTime === time;
                  return (
                    <button
                      key={time}
                      onClick={() => !isOccupied && setSelectedTime(time)}
                      disabled={isOccupied}
                      className={`time-slot py-2.5 rounded-lg text-sm border border-white/10 ${
                        isSelected ? 'selected' : ''
                      } ${isOccupied ? 'occupied' : ''}`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>

              {occupiedSlots.length === HORARIOS_DISPONIBLES.length && (
                <div className="text-center py-4 mt-3">
                  <AlertTriangle className="w-8 h-8 text-accent mx-auto mb-2" />
                  <p className="text-accent font-medium text-sm">Día completo</p>
                  <p className="text-white/50 text-xs">No hay horarios disponibles</p>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}

      {/* Reserve button */}
      {selectedDate && selectedTime && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onReserve}
          disabled={loading}
          className="btn-gold w-full py-4 rounded-xl text-lg font-bold disabled:opacity-50"
        >
          {loading ? 'Reservando...' : `Confirmar Reserva — ${formatDateShort(selectedDate)} a las ${selectedTime}`}
        </motion.button>
      )}
    </div>
  );
}
