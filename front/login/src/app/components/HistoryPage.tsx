import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MessageCircle, User, UtensilsCrossed, Loader2 } from 'lucide-react';
import { getMeusComentarios, getToken, mensagemDeErro, type MeuComentario } from '../services/api';

interface HistoryPageProps {
  onBack: () => void;
}

const mealTypeColors: Record<string, string> = {
  'Café da manhã': 'bg-amber-100 text-amber-700',
  'Almoço': 'bg-orange-100 text-orange-700',
  'Lanche': 'bg-blue-100 text-blue-700',
};

export function HistoryPage({ onBack }: HistoryPageProps) {
  const [comentarios, setComentarios] = useState<MeuComentario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) { setCarregando(false); return; }
    getMeusComentarios(token)
      .then(setComentarios)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, []);

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.slice(0, 10).split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    return `${days[date.getDay()]}, ${parseInt(day)} de ${months[date.getMonth()]} de ${year}`;
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'agora há pouco';
    if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `há ${Math.floor(seconds / 3600)}h`;
    return `há ${Math.floor(seconds / 86400)} dias`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={onBack} className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Histórico de Comentários</h2>
          <p className="text-gray-600">Veja todos os comentários que você fez</p>
        </motion.div>

        {carregando && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
          </div>
        )}

        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 text-sm">{erro}</div>
        )}

        {!carregando && !erro && (
          comentarios.length > 0 ? (
            <div className="space-y-6">
              {comentarios.map((comment, index) => {
                const hidden = comment.status === 'oculto';
                return (
                  <motion.div
                    key={comment.id_comentario}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`bg-white rounded-2xl shadow-md p-6 ${hidden ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-800">Você</p>
                          {comment.editado_em && <span className="text-xs text-gray-500">(editado)</span>}
                          {hidden && <span className="text-xs text-red-600">(ocultado pela moderação)</span>}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>{formatDate(comment.data_cardapio)}</span>
                          <span>•</span>
                          <span>{getTimeAgo(comment.criado_em)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${mealTypeColors[comment.tipo] ?? 'bg-gray-100 text-gray-700'}`}>
                        <UtensilsCrossed className="w-4 h-4" />
                        {comment.tipo}
                      </span>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-gray-700">{comment.mensagem}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-white rounded-2xl shadow-md p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <MessageCircle className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-600">Você ainda não fez nenhum comentário.</p>
            </motion.div>
          )
        )}
      </div>
    </div>
  );
}
