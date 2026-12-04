import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { getAdminCardapios, getToken, mensagemDeErro } from '../../services/api';

export function CafeteriaCalendarVertical() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [diasComCardapio, setDiasComCardapio] = useState<Set<string>>(new Set());
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const dayNames = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const mes = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    setCarregando(true);
    setErro('');

    getAdminCardapios(token, { mes })
      .then(rows => {
        const dias = new Set<string>();
        rows.forEach(r => dias.add(r.data_cardapio.slice(0, 10)));
        setDiasComCardapio(dias);
      })
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, [currentDate.getFullYear(), currentDate.getMonth()]);

  const hasMenu = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return diasComCardapio.has(dateStr);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  // Estatísticas do mês exibido, considerando só os dias já passados (ou hoje)
  const hoje = new Date();
  const ehMesAtual = currentDate.getMonth() === hoje.getMonth() && currentDate.getFullYear() === hoje.getFullYear();
  const ultimoDiaConsiderado = ehMesAtual ? hoje.getDate() : daysInMonth;
  let diasComCardapioCount = 0;
  for (let d = 1; d <= ultimoDiaConsiderado; d++) {
    if (hasMenu(d)) diasComCardapioCount++;
  }
  const diasSemCardapioCount = ultimoDiaConsiderado - diasComCardapioCount;

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Calendário de Cardápios</h2>
        <p className="text-sm text-gray-600">Visualize quais dias já têm cardápio cadastrado</p>
      </motion.div>

      {/* Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <button onClick={previousMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h3 className="text-lg font-semibold text-gray-800">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {carregando ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
          </div>
        ) : erro ? (
          <p className="text-center text-red-700 text-sm py-8">{erro}</p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {dayNames.map((day, i) => (
                <div key={i} className="text-center text-xs font-medium text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                <div key={`empty-${index}`} className="aspect-square" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const hasMenuDay = hasMenu(day);

                return (
                  <div
                    key={day}
                    className={`
                      aspect-square rounded-xl font-medium transition-all relative flex items-center justify-center text-sm
                      ${isToday(day)
                        ? 'bg-orange-600 text-white ring-2 ring-orange-400'
                        : hasMenuDay
                        ? 'bg-orange-100 text-orange-700 border-2 border-orange-300'
                        : 'bg-gray-50 text-gray-700'
                      }
                    `}
                  >
                    {day}
                    {hasMenuDay && !isToday(day) && (
                      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <h3 className="text-lg font-bold text-gray-800 mb-4">Legenda</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-xl ring-2 ring-orange-400"></div>
            <span className="text-sm text-gray-700">Dia atual</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 border-2 border-orange-300 rounded-xl"></div>
            <span className="text-sm text-gray-700">Cardápio cadastrado</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-50 rounded-xl"></div>
            <span className="text-sm text-gray-700">Sem cardápio</span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      {!carregando && !erro && (
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl shadow-md p-5"
          >
            <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center mb-3">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{diasComCardapioCount}</p>
            <p className="text-sm text-gray-600 mt-1">Cardápios cadastrados</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-white rounded-3xl shadow-md p-5"
          >
            <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center mb-3">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{diasSemCardapioCount}</p>
            <p className="text-sm text-gray-600 mt-1">Dias sem cardápio (até hoje)</p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
