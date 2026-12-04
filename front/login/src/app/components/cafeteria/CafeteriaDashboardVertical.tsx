import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp, Coffee, UtensilsCrossed, Cookie, MessageSquare, Clock, Loader2 } from 'lucide-react';
import {
  getAdminStats,
  getCardapioHoje,
  getAdminComentarios,
  getToken,
  mensagemDeErro,
  type AdminStats,
  type PratoCardapio,
  type ComentarioAdmin,
} from '../../services/api';

const mealTypeIcons = {
  'Café da manhã': Coffee,
  'Almoço': UtensilsCrossed,
  'Lanche': Cookie,
};

export function CafeteriaDashboardVertical() {
  const [showMeals, setShowMeals] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [todayMeals, setTodayMeals] = useState<PratoCardapio[]>([]);
  const [todayComments, setTodayComments] = useState<ComentarioAdmin[]>([]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const hoje = new Date().toISOString().slice(0, 10);

    Promise.all([
      getAdminStats(token),
      // Cardápio de hoje pode não existir ainda — trata 404 como lista vazia
      getCardapioHoje().catch(() => []),
      getAdminComentarios(token, { data: hoje }),
    ])
      .then(([statsResp, cardapioResp, comentariosResp]) => {
        setStats(statsResp);
        setTodayMeals(cardapioResp);
        setTodayComments(comentariosResp);
      })
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
      </div>
    );
  }

  if (erro) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center text-red-700 text-sm">
        {erro}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-3xl shadow-md p-6"
      >
        <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <p className="text-sm opacity-90">Cardápios Hoje</p>
            <p className="text-3xl font-bold">{stats?.cardapiosHoje ?? 0}</p>
          </div>
          <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <p className="text-sm opacity-90">Comentários Hoje</p>
            <p className="text-3xl font-bold">{stats?.comentariosHoje ?? 0}</p>
          </div>
        </div>
      </motion.div>

      {/* Expandable Meals Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl shadow-md overflow-hidden"
      >
        <button
          onClick={() => setShowMeals(!showMeals)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="w-6 h-6 text-orange-600" />
            <div className="text-left">
              <h3 className="font-bold text-gray-800">Cardápios de Hoje</h3>
              <p className="text-sm text-gray-600">{todayMeals.length} itens</p>
            </div>
          </div>
          {showMeals ? <ChevronUp className="w-5 h-5 text-gray-600" /> : <ChevronDown className="w-5 h-5 text-gray-600" />}
        </button>

        {showMeals && (
          <div className="px-6 pb-4 space-y-3">
            {todayMeals.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Nenhum cardápio cadastrado para hoje.</p>
            ) : (
              todayMeals.map((meal, i) => {
                const Icon = mealTypeIcons[meal.refeicao as keyof typeof mealTypeIcons] ?? UtensilsCrossed;
                return (
                  <div key={`${meal.id_cardapio}-${i}`} className="flex items-center gap-3 p-3 bg-orange-50 rounded-2xl">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Icon className="w-5 h-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{meal.nome}</h4>
                      <p className="text-xs text-gray-600">{meal.refeicao}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </motion.div>

      {/* Expandable Comments Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl shadow-md overflow-hidden"
      >
        <button
          onClick={() => setShowComments(!showComments)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-blue-600" />
            <div className="text-left">
              <h3 className="font-bold text-gray-800">Comentários de Hoje</h3>
              <p className="text-sm text-gray-600">{todayComments.length} comentários</p>
            </div>
          </div>
          {showComments ? <ChevronUp className="w-5 h-5 text-gray-600" /> : <ChevronDown className="w-5 h-5 text-gray-600" />}
        </button>

        {showComments && (
          <div className="px-6 pb-4 space-y-3">
            {todayComments.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Nenhum comentário hoje ainda.</p>
            ) : (
              todayComments.map((comment) => (
                <div key={comment.id_comentario} className="p-4 bg-blue-50 rounded-2xl">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-gray-800">{comment.autor}</h4>
                    <span className="text-xs text-gray-600">
                      {new Date(comment.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{comment.mensagem ?? '(comentário oculto)'}</p>
                  <span className="text-xs text-blue-700 font-medium">{comment.tipo}</span>
                </div>
              ))
            )}
          </div>
        )}
      </motion.div>

      {/* Recent Changes */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-6 h-6 text-gray-600" />
          <h3 className="font-bold text-gray-800">Últimas Alterações</h3>
        </div>
        <div className="space-y-3">
          {(stats?.atividade ?? []).length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">Sem atividade recente.</p>
          ) : (
            stats!.atividade.map((change, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{change.acao}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(change.data_hora).toLocaleString('pt-BR')}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">por {change.usuario}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
