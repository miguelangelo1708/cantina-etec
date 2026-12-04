import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Coffee, UtensilsCrossed, Cookie, Loader2 } from 'lucide-react';
import { MealCard } from './MealCard';
import { getCardapioPorData, mensagemDeErro, type PratoCardapio } from '../services/api';

interface CalendarViewProps {
  onBack: () => void;
  studentMeals: string[];
}

const refeicaoPorTab = {
  breakfast: 'Café da manhã',
  lunch: 'Almoço',
  snack: 'Lanche',
} as const;

function formatDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function CalendarView({ onBack }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<'breakfast' | 'lunch' | 'snack'>('breakfast');

  const [cardapiosPorData, setCardapiosPorData] = useState<Record<string, PratoCardapio[]>>({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Intervalo disponível: semana atual + próxima semana
  const currentDay = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));

  const endOfNextWeek = new Date(startOfWeek);
  endOfNextWeek.setDate(startOfWeek.getDate() + 13);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Busca o cardápio real das duas semanas disponíveis (14 dias) em paralelo
  useEffect(() => {
    setCarregando(true);
    setErro('');
    const datas: string[] = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      datas.push(formatDateStr(date));
    }

    Promise.all(datas.map(data => getCardapioPorData(data).catch(() => [] as PratoCardapio[])))
      .then(resultados => {
        const mapa: Record<string, PratoCardapio[]> = {};
        datas.forEach((data, i) => { mapa[data] = resultados[i]; });
        setCardapiosPorData(mapa);
      })
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasMenu = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = formatDateStr(date);
    return (cardapiosPorData[dateStr]?.length ?? 0) > 0;
  };

  const isDateInRange = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    date.setHours(0, 0, 0, 0);
    return date >= startOfWeek && date <= endOfNextWeek;
  };

  const previousMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const isToday = (day: number) => {
    const t = new Date();
    return day === t.getDate() && currentDate.getMonth() === t.getMonth() && currentDate.getFullYear() === t.getFullYear();
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return day === selectedDate.getDate() && currentDate.getMonth() === selectedDate.getMonth() && currentDate.getFullYear() === selectedDate.getFullYear();
  };

  const handleDayClick = (day: number) => {
    if (isDateInRange(day)) {
      setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    }
  };

  const tabs = [
    { id: 'breakfast' as const, name: 'Café da Manhã', icon: Coffee },
    { id: 'lunch' as const, name: 'Almoço', icon: UtensilsCrossed },
    { id: 'snack' as const, name: 'Lanche', icon: Cookie },
  ];

  const formatSelectedDate = () => {
    if (!selectedDate) return '';
    const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    return `${days[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${monthNames[selectedDate.getMonth()]} de ${selectedDate.getFullYear()}`;
  };

  const pratosDoDiaSelecionado = selectedDate
    ? (cardapiosPorData[formatDateStr(selectedDate)] ?? []).filter(p => p.refeicao === refeicaoPorTab[activeTab])
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={onBack} className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Calendário de Cardápios</h2>
          <p className="text-gray-600">Selecione um dia para ver o cardápio</p>
        </motion.div>

        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 text-center text-red-700 text-sm">{erro}</div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <button onClick={previousMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h3 className="text-xl font-semibold text-gray-800">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {carregando ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-2 mb-2">
                {dayNames.map(day => (
                  <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                  <div key={`empty-${index}`} className="aspect-square" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, index) => {
                  const day = index + 1;
                  const inRange = isDateInRange(day);
                  const hasMenuDay = hasMenu(day);

                  return (
                    <motion.button
                      key={day}
                      onClick={() => handleDayClick(day)}
                      whileHover={inRange ? { scale: 1.05 } : {}}
                      whileTap={inRange ? { scale: 0.95 } : {}}
                      disabled={!inRange}
                      className={`
                        aspect-square rounded-xl font-medium transition-all relative
                        ${!inRange
                          ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                          : isToday(day)
                          ? 'bg-orange-600 text-white hover:bg-orange-700 ring-2 ring-orange-400'
                          : isSelected(day)
                          ? 'bg-blue-500 text-white'
                          : hasMenuDay
                          ? 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-2 border-orange-300'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }
                      `}
                    >
                      {day}
                      {hasMenuDay && !isToday(day) && !isSelected(day) && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </>
          )}
        </motion.div>

        {selectedDate && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{formatSelectedDate()}</h3>
            </div>

            <div className="mb-8">
              <div className="bg-white rounded-2xl shadow-md p-2 flex gap-2 overflow-x-auto">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      flex-1 min-w-[140px] px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2
                      ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                        : 'text-gray-600 hover:bg-orange-50'
                      }
                    `}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{tab.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Cardápio</h3>
              {pratosDoDiaSelecionado.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-8">Nenhum prato cadastrado para esta refeição neste dia.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pratosDoDiaSelecionado.map((prato, index) => (
                    <MealCard
                      key={`${prato.id_cardapio}-${prato.nome}`}
                      meal={{ id: String(prato.id_cardapio) + prato.nome, name: prato.nome, description: prato.descricao, category: prato.categoria }}
                      index={index}
                      mealType={activeTab}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
