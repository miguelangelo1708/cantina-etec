import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Coffee, UtensilsCrossed, Cookie, Loader2, Megaphone } from 'lucide-react';
import { MealCard } from './MealCard';
import { CommentSection } from './CommentSection';
import { StarRating } from './StarRating';
import { getCardapioHoje, mealLabelToId, mensagemDeErro, getAvisos, type PratoCardapio, type Aviso } from '../services/api';

interface StudentDashboardProps {
  studentName: string;
  studentMeals: string[];
  studentPeriod: string;
}

type MealId = 'breakfast' | 'lunch' | 'snack';

// Agrupa os pratos retornados pela API por refeição, guardando
// também o id_cardapio de cada refeição (necessário para comentar).
interface RefeicaoAgrupada {
  idCardapio: number;
  pratos: PratoCardapio[];
}

export function StudentDashboard({ studentName, studentMeals, studentPeriod }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<MealId>('breakfast');
  const [cardapio, setCardapio] = useState<Record<MealId, RefeicaoAgrupada | null>>({
    breakfast: null,
    lunch: null,
    snack: null,
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  useEffect(() => {
    getAvisos()
      .then(setAvisos)
      .catch(() => setAvisos([])); // avisos são um "extra" — se falhar, não bloqueia o resto do painel
  }, []);

  useEffect(() => {
    let ativo = true;

    getCardapioHoje()
      .then(pratos => {
        if (!ativo) return;

        const agrupado: Record<MealId, RefeicaoAgrupada | null> = {
          breakfast: null,
          lunch: null,
          snack: null,
        };

        for (const prato of pratos) {
          const mealId = mealLabelToId[prato.refeicao] as MealId | undefined;
          if (!mealId) continue;

          if (!agrupado[mealId]) {
            agrupado[mealId] = { idCardapio: prato.id_cardapio, pratos: [] };
          }
          agrupado[mealId]!.pratos.push(prato);
        }

        setCardapio(agrupado);
      })
      .catch(err => {
        if (ativo) setErro(mensagemDeErro(err));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  // Verifica se o aluno pode comentar nessa refeição (consome ela
  // e, no caso do lanche, está em período compatível)
  const canCommentOnMeal = (mealType: MealId) => {
    if (!studentMeals.includes(mealType)) return false;

    if (mealType === 'snack' && studentPeriod === 'manha') {
      return false;
    }

    return true;
  };

  const tabs = [
    { id: 'breakfast' as const, name: 'Café da Manhã', icon: Coffee, enabled: studentMeals.includes('breakfast') },
    { id: 'lunch' as const, name: 'Almoço', icon: UtensilsCrossed, enabled: studentMeals.includes('lunch') },
    { id: 'snack' as const, name: 'Lanche', icon: Cookie, enabled: studentMeals.includes('snack') },
  ];

  const getCurrentDate = () => {
    const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const now = new Date();
    return `${days[now.getDay()]}, ${now.getDate()} de ${months[now.getMonth()]} de ${now.getFullYear()}`;
  };

  const refeicaoAtual = cardapio[activeTab];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Olá, {studentName}! 👋
          </h2>
          <p className="text-gray-600">{getCurrentDate()}</p>
        </motion.div>

        {/* Avisos */}
        {avisos.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="mb-8 space-y-3"
          >
            {avisos.map((aviso) => (
              <div key={aviso.id_aviso} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Megaphone className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h4 className="font-semibold text-amber-900">{aviso.titulo}</h4>
                  <p className="text-sm text-amber-800 mt-0.5">{aviso.mensagem}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Meal Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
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
        </motion.div>

        {/* Meal Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-12"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Cardápio do Dia</h3>

          {carregando ? (
            <div className="bg-white rounded-2xl shadow-md p-12 text-center">
              <Loader2 className="w-8 h-8 mx-auto text-orange-500 animate-spin" />
            </div>
          ) : erro ? (
            <div className="bg-white rounded-2xl shadow-md p-12 text-center">
              <p className="text-red-600">{erro}</p>
            </div>
          ) : refeicaoAtual && refeicaoAtual.pratos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {refeicaoAtual.pratos.map((prato, index) => (
                <MealCard
                  key={`${prato.id_cardapio}-${prato.nome}`}
                  meal={{
                    id: String(prato.id_cardapio),
                    name: prato.nome,
                    description: prato.descricao,
                    category: prato.categoria,
                  }}
                  index={index}
                  mealType={activeTab}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-md p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <UtensilsCrossed className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-600">Ainda não há cardápio cadastrado para esta refeição hoje.</p>
            </div>
          )}
        </motion.div>

        {/* Avaliação por estrelas */}
        {refeicaoAtual && canCommentOnMeal(activeTab) && (
          <StarRating idCardapio={refeicaoAtual.idCardapio} />
        )}

        {/* Comments Section */}
        <CommentSection
          idCardapio={refeicaoAtual?.idCardapio ?? null}
          tipoBackend={
            activeTab === 'breakfast' ? 'Café da manhã'
            : activeTab === 'lunch' ? 'Almoço'
            : 'Lanche'
          }
          currentUserName={studentName}
          canComment={canCommentOnMeal(activeTab)}
        />
      </div>
    </div>
  );
}
