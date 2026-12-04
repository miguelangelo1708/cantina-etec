import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, MessageSquare, Filter, X, Clock, Calendar, Loader2 } from 'lucide-react';
import {
  getAdminComentarios,
  moderarComentario,
  getHistoricoModeracao,
  getToken,
  mensagemDeErro,
  type ComentarioAdmin,
  type ModeracaoHistorico,
} from '../../services/api';

interface ModerationViewVerticalProps {
  userRole: 'direcao' | 'superadmin';
}

export function ModerationViewVertical({ userRole }: ModerationViewVerticalProps) {
  const role = userRole;
  const [filterStatus, setFilterStatus] = useState<'all' | 'visivel' | 'oculto'>('all');
  const [comentarios, setComentarios] = useState<ComentarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [showHideModal, setShowHideModal] = useState(false);
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedComment, setSelectedComment] = useState<ComentarioAdmin | null>(null);
  const [hideReason, setHideReason] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erroModal, setErroModal] = useState('');
  const [historico, setHistorico] = useState<ModeracaoHistorico[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  const carregarComentarios = () => {
    const token = getToken();
    if (!token) return;
    setCarregando(true);
    getAdminComentarios(token, filterStatus !== 'all' ? { status: filterStatus } : undefined)
      .then(setComentarios)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  };

  useEffect(carregarComentarios, [filterStatus]);

  const handleHideComment = (comment: ComentarioAdmin) => {
    setSelectedComment(comment);
    setHideReason('');
    setErroModal('');
    setShowHideModal(true);
  };

  const handleRevealComment = (comment: ComentarioAdmin) => {
    setSelectedComment(comment);
    setErroModal('');
    setShowRevealModal(true);
  };

  const handleShowHistory = (comment: ComentarioAdmin) => {
    setSelectedComment(comment);
    setShowHistoryModal(true);
    setCarregandoHistorico(true);
    const token = getToken();
    if (!token) return;
    getHistoricoModeracao(comment.id_comentario, token)
      .then(setHistorico)
      .catch(() => setHistorico([]))
      .finally(() => setCarregandoHistorico(false));
  };

  const confirmHide = async () => {
    if (!hideReason.trim() || !selectedComment) return;
    const token = getToken();
    if (!token) return;
    setEnviando(true);
    setErroModal('');
    try {
      await moderarComentario(selectedComment.id_comentario, 'ocultar', hideReason.trim(), token);
      setShowHideModal(false);
      setHideReason('');
      carregarComentarios();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  const confirmReveal = async () => {
    if (!selectedComment) return;
    const token = getToken();
    if (!token) return;
    setEnviando(true);
    setErroModal('');
    try {
      // O backend exige um motivo (mínimo 5 caracteres) mesmo para revelar
      await moderarComentario(selectedComment.id_comentario, 'revelar', 'Revelado pela administração', token);
      setShowRevealModal(false);
      carregarComentarios();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  const filteredComments = comentarios;

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Moderação de Comentários</h2>
        <p className="text-sm text-gray-600">Gerencie os comentários dos alunos</p>
      </motion.div>

      {/* Filter */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-3xl shadow-md p-4">
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-600" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | 'visivel' | 'oculto')}
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          >
            <option value="all">Todos os comentários</option>
            <option value="visivel">Visíveis</option>
            <option value="oculto">Ocultos</option>
          </select>
        </div>
      </motion.div>

      {carregando && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
        </div>
      )}

      {erro && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center text-red-700 text-sm">{erro}</div>
      )}

      {/* Comments List */}
      {!carregando && !erro && (
        <div className="space-y-3">
          {filteredComments.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-8">Nenhum comentário encontrado.</p>
          ) : (
            filteredComments.map((comment, index) => (
              <motion.div
                key={comment.id_comentario}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (index * 0.05) }}
                className={`bg-white rounded-3xl shadow-md p-5 ${comment.status === 'oculto' ? 'opacity-75' : ''}`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800">{comment.autor}</h3>
                        <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(comment.criado_em).toLocaleDateString('pt-BR')} às {new Date(comment.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        comment.status === 'visivel' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {comment.status === 'visivel' ? 'Visível' : 'Oculto'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{comment.mensagem ?? '(comentário oculto)'}</p>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-medium">
                      {comment.tipo}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleShowHistory(comment)}
                    className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Clock className="w-4 h-4" />
                    Histórico
                  </button>
                  {comment.status === 'visivel' ? (
                    <button
                      onClick={() => handleHideComment(comment)}
                      className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-2xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <EyeOff className="w-4 h-4" />
                      Ocultar
                    </button>
                  ) : role === 'superadmin' ? (
                    <button
                      onClick={() => handleRevealComment(comment)}
                      className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-2xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Revelar
                    </button>
                  ) : (
                    <div className="flex-1 px-4 py-2 bg-gray-200 text-gray-500 rounded-2xl text-sm font-medium text-center">
                      Sem permissão
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Hide Modal */}
      <AnimatePresence>
        {showHideModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Ocultar Comentário</h3>
                <button onClick={() => setShowHideModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">Por favor, informe o motivo para ocultar este comentário (mínimo 5 caracteres):</p>

              <textarea
                value={hideReason}
                onChange={(e) => setHideReason(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                placeholder="Motivo da moderação"
                rows={4}
              />

              {erroModal && <p className="text-sm text-red-600 mt-2">{erroModal}</p>}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowHideModal(false)} className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors">
                  Cancelar
                </button>
                <button
                  onClick={confirmHide}
                  disabled={hideReason.trim().length < 5 || enviando}
                  className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {enviando && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reveal Modal */}
      <AnimatePresence>
        {showRevealModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Revelar Comentário</h3>
                <button onClick={() => setShowRevealModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-6">Tem certeza que deseja tornar este comentário visível novamente?</p>
              {erroModal && <p className="text-sm text-red-600 mb-4">{erroModal}</p>}

              <div className="flex gap-3">
                <button onClick={() => setShowRevealModal(false)} className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors">
                  Cancelar
                </button>
                <button
                  onClick={confirmReveal}
                  disabled={enviando}
                  className="flex-1 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {enviando && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {showHistoryModal && selectedComment && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Histórico do Comentário</h3>
                <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <p className="text-sm font-semibold text-blue-800">Comentário Criado</p>
                  </div>
                  <p className="text-xs text-blue-700">
                    {new Date(selectedComment.criado_em).toLocaleDateString('pt-BR')} às {new Date(selectedComment.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">Por: {selectedComment.autor}</p>
                </div>

                {carregandoHistorico ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                  </div>
                ) : historico.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center py-4">Nenhuma ação de moderação registrada.</p>
                ) : (
                  historico.map((h) => (
                    <div key={h.id_moderacao} className={`p-3 rounded-2xl ${h.acao === 'ocultar' ? 'bg-red-50' : 'bg-green-50'}`}>
                      <div className="flex items-center gap-2 mb-2">
                        {h.acao === 'ocultar' ? <EyeOff className="w-4 h-4 text-red-600" /> : <Eye className="w-4 h-4 text-green-600" />}
                        <p className={`text-sm font-semibold ${h.acao === 'ocultar' ? 'text-red-800' : 'text-green-800'}`}>
                          {h.acao === 'ocultar' ? 'Comentário Oculto' : 'Comentário Revelado'}
                        </p>
                      </div>
                      <p className={`text-xs mt-1 ${h.acao === 'ocultar' ? 'text-red-600' : 'text-green-600'}`}>
                        {new Date(h.feito_em).toLocaleString('pt-BR')} — Por: {h.feito_por}
                      </p>
                      <p className={`text-xs mt-1 ${h.acao === 'ocultar' ? 'text-red-600' : 'text-green-600'}`}>Motivo: {h.motivo}</p>
                    </div>
                  ))
                )}
              </div>

              <button onClick={() => setShowHistoryModal(false)} className="w-full mt-6 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors">
                Fechar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
