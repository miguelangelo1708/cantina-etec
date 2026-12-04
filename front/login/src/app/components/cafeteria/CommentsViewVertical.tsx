import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Coffee, UtensilsCrossed, Cookie, Eye, Info, Loader2 } from 'lucide-react';
import { getAdminComentarios, getToken, mensagemDeErro, type ComentarioAdmin } from '../../services/api';

const mealTypeIcons: Record<string, typeof Coffee> = {
  'Café da manhã': Coffee,
  'Almoço': UtensilsCrossed,
  'Lanche': Cookie,
};

const mealTypeColors: Record<string, string> = {
  'Café da manhã': 'bg-amber-100 text-amber-700',
  'Almoço': 'bg-orange-100 text-orange-700',
  'Lanche': 'bg-blue-100 text-blue-700',
};

export function CommentsViewVertical() {
  const [comentarios, setComentarios] = useState<ComentarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    getAdminComentarios(token)
      .then(setComentarios)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Comentários dos Alunos</h2>
        <p className="text-sm text-gray-600">Visualização somente leitura</p>
      </motion.div>

      {/* Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-5"
      >
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-blue-800 font-medium mb-1">Atenção</p>
            <p className="text-sm text-blue-700">
              Como funcionário do refeitório, você pode apenas visualizar os comentários dos alunos.
              Não é possível responder, editar, excluir ou moderar comentários neste perfil.
            </p>
          </div>
        </div>
      </motion.div>

      {carregando && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
        </div>
      )}

      {erro && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center text-red-700 text-sm">
          {erro}
        </div>
      )}

      {/* Comments List */}
      {!carregando && !erro && (
        <div className="space-y-4">
          {comentarios.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-8">Nenhum comentário ainda.</p>
          ) : (
            comentarios.map((comment, index) => {
              const MealIcon = mealTypeIcons[comment.tipo] ?? UtensilsCrossed;
              const hidden = comment.status === 'oculto';

              return (
                <motion.div
                  key={comment.id_comentario}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + (index * 0.05) }}
                  className={`bg-white rounded-3xl shadow-md p-5 ${hidden ? 'opacity-60' : ''}`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{comment.autor}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>{new Date(comment.criado_em).toLocaleDateString('pt-BR')}</span>
                          <span>•</span>
                          <span>{new Date(comment.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                          {comment.editado_em && <span className="text-orange-600">(editado)</span>}
                        </div>
                      </div>
                    </div>

                    {/* Meal Type Badge */}
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${mealTypeColors[comment.tipo] ?? 'bg-gray-100 text-gray-700'}`}>
                      <MealIcon className="w-4 h-4" />
                      {comment.tipo}
                    </span>
                  </div>

                  {/* Content */}
                  <div className={`p-4 rounded-2xl ${hidden ? 'bg-gray-100 border border-gray-300' : 'bg-gray-50'}`}>
                    {hidden ? (
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-gray-500" />
                        <p className="text-sm text-gray-600 italic">
                          Este comentário foi ocultado pela moderação.
                        </p>
                      </div>
                    ) : (
                      <p className="text-gray-700">{comment.mensagem}</p>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
