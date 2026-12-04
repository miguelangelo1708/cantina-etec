import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Edit, Trash2, Clock, Loader2, AlertCircle, X, Check, Image as ImageIcon } from 'lucide-react';
import {
  getComentarios,
  postComentario,
  postComentarioComImagem,
  editarComentario,
  apagarComentario,
  getToken,
  mensagemDeErro,
  type ComentarioBackend,
} from '../services/api';

const JANELA_EDICAO_MS = 5 * 60 * 1000; // 5 minutos — mesma regra do backend

interface CommentSectionProps {
  idCardapio: number | null;
  tipoBackend: string; // 'Café da manhã' | 'Almoço' | 'Lanche'
  currentUserName: string;
  canComment: boolean;
  isViewOnly?: boolean;
}

export function CommentSection({
  idCardapio,
  tipoBackend,
  currentUserName,
  canComment,
  isViewOnly = false,
}: CommentSectionProps) {
  const [comments, setComments] = useState<ComentarioBackend[]>([]);
  const [newComment, setNewComment] = useState('');
  const [imagemAnexada, setImagemAnexada] = useState<File | null>(null);
  const [previewImagem, setPreviewImagem] = useState<string | null>(null);
  const inputImagemRef = useRef<HTMLInputElement>(null);
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');
  const [erroLista, setErroLista] = useState('');

  // Edição inline
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [textoEdicao, setTextoEdicao] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [apagandoId, setApagandoId] = useState<number | null>(null);

  // Atualiza o relógio a cada segundo só para o cronômetro de edição
  // (5 minutos) contar corretamente na tela.
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const carregarComentarios = useCallback(() => {
    if (!idCardapio) {
      setComments([]);
      return;
    }
    setCarregando(true);
    setErroLista('');
    getComentarios(idCardapio)
      .then(setComments)
      .catch(err => setErroLista(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, [idCardapio]);

  useEffect(() => {
    carregarComentarios();
  }, [carregarComentarios]);

  const handleSelecionarImagem = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagemAnexada(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImagem(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removerImagemAnexada = () => {
    setImagemAnexada(null);
    setPreviewImagem(null);
    if (inputImagemRef.current) inputImagemRef.current.value = '';
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !idCardapio) return;
    const token = getToken();
    if (!token) {
      setErroEnvio('Sua sessão expirou. Faça login novamente.');
      return;
    }

    setEnviando(true);
    setErroEnvio('');
    try {
      const payload = { id_cardapio: idCardapio, tipo: tipoBackend, mensagem: newComment.trim() };
      if (imagemAnexada) {
        await postComentarioComImagem(payload, imagemAnexada, token);
      } else {
        await postComentario(payload, token);
      }
      setNewComment('');
      removerImagemAnexada();
      carregarComentarios();
    } catch (err) {
      setErroEnvio(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  const iniciarEdicao = (comment: ComentarioBackend) => {
    setEditandoId(comment.id_comentario);
    setTextoEdicao(comment.mensagem || '');
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setTextoEdicao('');
  };

  const salvarEdicao = async (id: number) => {
    const token = getToken();
    if (!token || !textoEdicao.trim()) return;

    setSalvandoEdicao(true);
    try {
      await editarComentario(id, textoEdicao.trim(), token);
      setEditandoId(null);
      carregarComentarios();
    } catch (err) {
      alert(mensagemDeErro(err));
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const apagarComment = async (id: number) => {
    const token = getToken();
    if (!token) return;
    if (!confirm('Apagar este comentário?')) return;

    setApagandoId(id);
    try {
      await apagarComentario(id, token);
      carregarComentarios();
    } catch (err) {
      alert(mensagemDeErro(err));
    } finally {
      setApagandoId(null);
    }
  };

  const getTimeAgo = (dataISO: string) => {
    const seconds = Math.floor((agora - new Date(dataISO).getTime()) / 1000);
    if (seconds < 60) return 'agora há pouco';
    if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `há ${Math.floor(seconds / 3600)}h`;
    return `há ${Math.floor(seconds / 86400)} dias`;
  };

  // Quanto tempo falta (em segundos) para a janela de edição de um
  // comentário fechar. Retorna null se já passou do prazo.
  const tempoRestanteEdicao = (criadoEm: string): number | null => {
    const restante = JANELA_EDICAO_MS - (agora - new Date(criadoEm).getTime());
    return restante > 0 ? Math.floor(restante / 1000) : null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white rounded-2xl shadow-md p-6"
    >
      <h3 className="text-xl font-semibold text-gray-800 mb-6">Comentários</h3>

      {/* Comment Input */}
      {canComment && !isViewOnly && idCardapio ? (
        <div className="mb-8">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Compartilhe sua opinião sobre a refeição..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                rows={3}
                disabled={enviando}
              />
              {erroEnvio && (
                <div className="flex items-start gap-2 mt-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{erroEnvio}</p>
                </div>
              )}

              {previewImagem && (
                <div className="relative inline-block mt-2">
                  <img src={previewImagem} alt="Prévia da imagem" className="h-24 w-24 object-cover rounded-xl border border-gray-200" />
                  <button
                    type="button"
                    onClick={removerImagemAnexada}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center hover:bg-gray-900"
                    title="Remover imagem"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between mt-2">
                <label className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-600 cursor-pointer transition-colors">
                  <ImageIcon className="w-4 h-4" />
                  <span>{imagemAnexada ? 'Trocar imagem' : 'Anexar imagem'}</span>
                  <input
                    ref={inputImagemRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSelecionarImagem}
                    disabled={enviando}
                    className="hidden"
                  />
                </label>

                <motion.button
                  whileHover={{ scale: enviando ? 1 : 1.05 }}
                  whileTap={{ scale: enviando ? 1 : 0.95 }}
                  onClick={handlePostComment}
                  disabled={!newComment.trim() || enviando}
                  className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-medium hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {enviando ? 'Enviando...' : 'Enviar'}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      ) : !isViewOnly ? (
        <div className="mb-8 p-4 bg-orange-50 border border-orange-200 rounded-xl text-center">
          <p className="text-sm text-orange-700">
            {idCardapio
              ? 'Apenas estudantes que consomem esta refeição podem comentar.'
              : 'Ainda não há cardápio cadastrado para comentar.'}
          </p>
        </div>
      ) : (
        <div className="mb-8 p-4 bg-gray-100 border border-gray-300 rounded-xl text-center">
          <p className="text-sm text-gray-700">
            Comentários desabilitados para esta visualização.
          </p>
        </div>
      )}

      {/* Comments List */}
      {carregando ? (
        <div className="text-center py-8">
          <Loader2 className="w-6 h-6 mx-auto text-orange-500 animate-spin" />
        </div>
      ) : erroLista ? (
        <p className="text-center text-red-600 text-sm py-4">{erroLista}</p>
      ) : comments.length === 0 ? (
        <p className="text-center text-gray-500 text-sm py-4">
          Ainda não há comentários nesta refeição. Seja o primeiro!
        </p>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {comments
              .filter(c => !c.id_pai) // por enquanto exibe só comentários raiz
              .map((comment) => {
                const oculto = comment.ocultado ?? comment.status === 'oculto';
                const ehAutor = comment.autor === currentUserName;
                const segundosRestantes = tempoRestanteEdicao(comment.criado_em);
                const podeEditar = ehAutor && !oculto && segundosRestantes !== null;

                return (
                  <motion.div
                    key={comment.id_comentario}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className={oculto ? 'opacity-60' : ''}
                  >
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>

                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-2xl p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-semibold text-gray-800">{comment.autor}</p>
                              <p className="text-xs text-gray-500">
                                {getTimeAgo(comment.criado_em)}
                                {comment.editado_em && <span className="ml-1">(editado)</span>}
                                {podeEditar && segundosRestantes !== null && (
                                  <span className="ml-2 text-orange-600 inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {Math.floor(segundosRestantes / 60)}:
                                    {(segundosRestantes % 60).toString().padStart(2, '0')}
                                  </span>
                                )}
                              </p>
                            </div>

                            {podeEditar && editandoId !== comment.id_comentario && (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => iniciarEdicao(comment)}
                                  className="text-gray-400 hover:text-orange-600 p-1"
                                  title="Editar"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => apagarComment(comment.id_comentario)}
                                  disabled={apagandoId === comment.id_comentario}
                                  className="text-gray-400 hover:text-red-600 p-1"
                                  title="Apagar"
                                >
                                  {apagandoId === comment.id_comentario
                                    ? <Loader2 className="w-4 h-4 animate-spin" />
                                    : <Trash2 className="w-4 h-4" />}
                                </button>
                              </div>
                            )}
                          </div>

                          {oculto ? (
                            <p className="text-sm text-gray-500 italic">
                              Este comentário foi ocultado pela moderação.
                            </p>
                          ) : editandoId === comment.id_comentario ? (
                            <div>
                              <textarea
                                value={textoEdicao}
                                onChange={(e) => setTextoEdicao(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-orange-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
                                rows={2}
                                disabled={salvandoEdicao}
                              />
                              <div className="flex justify-end gap-2 mt-2">
                                <button
                                  onClick={cancelarEdicao}
                                  className="p-1.5 text-gray-500 hover:text-gray-700"
                                  title="Cancelar"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => salvarEdicao(comment.id_comentario)}
                                  disabled={salvandoEdicao || !textoEdicao.trim()}
                                  className="p-1.5 text-green-600 hover:text-green-700 disabled:opacity-50"
                                  title="Salvar"
                                >
                                  {salvandoEdicao ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-gray-700">{comment.mensagem}</p>
                          )}

                          {!oculto && editandoId !== comment.id_comentario && comment.midias && comment.midias.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {comment.midias.map((midia, i) => (
                                <img
                                  key={i}
                                  src={midia.url}
                                  alt="Imagem anexada ao comentário"
                                  className="h-28 w-28 object-cover rounded-xl border border-gray-200"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
