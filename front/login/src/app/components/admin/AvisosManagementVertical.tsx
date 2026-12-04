import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Megaphone, Plus, X, Loader2, Calendar } from 'lucide-react';
import {
  getAdminAvisos,
  postAdminAviso,
  patchAdminAvisoStatus,
  getToken,
  mensagemDeErro,
  type Aviso,
} from '../../services/api';

export function AvisosManagementVertical() {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [validoAte, setValidoAte] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  const carregarAvisos = () => {
    const token = getToken();
    if (!token) return;
    setCarregando(true);
    getAdminAvisos(token)
      .then(setAvisos)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  };

  useEffect(carregarAvisos, []);

  const fecharModal = () => {
    setShowAddModal(false);
    setTitulo('');
    setMensagem('');
    setValidoAte('');
    setErroModal('');
  };

  const handlePublicar = async () => {
    const token = getToken();
    if (!token) return;
    setSalvando(true);
    setErroModal('');
    try {
      await postAdminAviso(
        { titulo: titulo.trim(), mensagem: mensagem.trim(), valido_ate: validoAte || undefined },
        token
      );
      fecharModal();
      carregarAvisos();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const handleToggleStatus = async (aviso: Aviso) => {
    const token = getToken();
    if (!token) return;
    try {
      await patchAdminAvisoStatus(aviso.id_aviso, aviso.status === 'ativo' ? 'inativo' : 'ativo', token);
      carregarAvisos();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-md p-6">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Avisos</h2>
            <p className="text-sm text-gray-600">Publique comunicados que os alunos verão no painel deles</p>
          </div>
          <button
            onClick={() => { fecharModal(); setShowAddModal(true); }}
            className="px-4 py-2 bg-orange-500 text-white rounded-2xl font-medium transition-all hover:bg-orange-600 shadow-lg shadow-orange-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo
          </button>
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

      {!carregando && !erro && (
        <div className="space-y-3">
          {avisos.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-md p-12 text-center text-gray-500">
              <Megaphone className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Nenhum aviso publicado ainda.</p>
            </div>
          ) : (
            avisos.map((aviso, index) => (
              <motion.div
                key={aviso.id_aviso}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className={`bg-white rounded-3xl shadow-md p-5 ${aviso.status === 'inativo' ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Megaphone className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-gray-800">{aviso.titulo}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${aviso.status === 'ativo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {aviso.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{aviso.mensagem}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                      <Calendar className="w-3 h-3" />
                      <span>Publicado em {new Date(aviso.publicado_em).toLocaleDateString('pt-BR')} por {aviso.publicado_por_nome}</span>
                    </div>
                    {aviso.valido_ate && (
                      <p className="text-xs text-gray-500 mt-1">Válido até {new Date(aviso.valido_ate).toLocaleDateString('pt-BR')}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleToggleStatus(aviso)}
                  className={`w-full px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${aviso.status === 'ativo' ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                >
                  {aviso.status === 'ativo' ? 'Desativar' : 'Reativar'}
                </button>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Novo Aviso</h3>
                <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Ex: Cantina fechada na sexta-feira"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mensagem</label>
                  <textarea
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Detalhes do aviso"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Válido até (opcional)</label>
                  <input
                    type="date"
                    value={validoAte}
                    onChange={(e) => setValidoAte(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {erroModal && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-3">{erroModal}</p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={fecharModal} className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors">
                  Cancelar
                </button>
                <button
                  onClick={handlePublicar}
                  disabled={!titulo.trim() || !mensagem.trim() || salvando}
                  className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                >
                  {salvando && <Loader2 className="w-4 h-4 animate-spin" />}
                  Publicar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
