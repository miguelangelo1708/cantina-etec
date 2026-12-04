import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Edit, Trash2, X, ChefHat, Search, Image as ImageIcon, Loader2 } from 'lucide-react';
import {
  getAdminPratos,
  postAdminPrato,
  putAdminPrato,
  deleteAdminPrato,
  getToken,
  mensagemDeErro,
  type PratoAdmin,
} from '../../services/api';

export function DishManagementVertical() {
  const [dishes, setDishes] = useState<PratoAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDish, setEditingDish] = useState<PratoAdmin | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [dishName, setDishName] = useState('');
  const [dishDescription, setDishDescription] = useState('');
  const [dishCategory, setDishCategory] = useState('');
  const [dishImage, setDishImage] = useState('');

  const carregarPratos = () => {
    const token = getToken();
    if (!token) return;
    setCarregando(true);
    getAdminPratos(token)
      .then(setDishes)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  };

  useEffect(carregarPratos, []);

  const filteredDishes = dishes.filter(dish =>
    dish.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (dish.categoria ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fecharModal = () => {
    setShowAddModal(false);
    setEditingDish(null);
    setDishName('');
    setDishDescription('');
    setDishCategory('');
    setDishImage('');
    setErroModal('');
  };

  const handleAddDish = async () => {
    const token = getToken();
    if (!token) return;

    setSalvando(true);
    setErroModal('');
    try {
      const payload = {
        nome: dishName.trim(),
        descricao: dishDescription.trim(),
        categoria: dishCategory.trim(),
        imagem_url: dishImage.trim() || undefined,
      };

      if (editingDish) {
        await putAdminPrato(editingDish.id_prato, { ...payload, ativo: editingDish.ativo }, token);
      } else {
        await postAdminPrato(payload, token);
      }

      fecharModal();
      carregarPratos();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const handleEditDish = (dish: PratoAdmin) => {
    setEditingDish(dish);
    setDishName(dish.nome);
    setDishDescription(dish.descricao ?? '');
    setDishCategory(dish.categoria ?? '');
    setDishImage(dish.imagem_url ?? '');
    setShowAddModal(true);
  };

  const handleDeleteDish = async (dish: PratoAdmin) => {
    const token = getToken();
    if (!token) return;
    if (!confirm('Tem certeza que deseja excluir este prato?')) return;

    try {
      await deleteAdminPrato(dish.id_prato, token);
      carregarPratos();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Gerenciar Pratos</h2>
            <p className="text-sm text-gray-600">Gerencie o catálogo de pratos disponíveis</p>
          </div>
          <button
            onClick={() => { fecharModal(); setShowAddModal(true); }}
            className="px-4 py-2 bg-orange-500 text-white rounded-2xl font-medium transition-all hover:bg-orange-600 shadow-lg shadow-orange-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar pratos..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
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

      {/* Dishes List */}
      {!carregando && !erro && (
        <div className="space-y-3">
          {filteredDishes.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-8">Nenhum prato cadastrado ainda.</p>
          ) : (
            filteredDishes.map((dish, index) => (
              <motion.div
                key={dish.id_prato}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + (index * 0.05) }}
                className="bg-white rounded-3xl shadow-md p-5"
              >
                <div className="flex items-start gap-4 mb-4">
                  {dish.imagem_url ? (
                    <img
                      src={dish.imagem_url}
                      alt={dish.nome}
                      className="w-14 h-14 rounded-2xl object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <ChefHat className="w-7 h-7 text-orange-600" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 mb-1">{dish.nome}</h3>
                    <p className="text-sm text-gray-600 mb-2">{dish.descricao}</p>
                    {dish.categoria && (
                      <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded-xl text-xs font-medium">
                        {dish.categoria}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditDish(dish)}
                    className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteDish(dish)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-2xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingDish ? 'Editar Prato' : 'Novo Prato'}
                </h3>
                <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Prato</label>
                  <input
                    type="text"
                    value={dishName}
                    onChange={(e) => setDishName(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Ex: Arroz integral"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                  <textarea
                    value={dishDescription}
                    onChange={(e) => setDishDescription(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Descrição do prato"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                  <input
                    type="text"
                    value={dishCategory}
                    onChange={(e) => setDishCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Ex: Carboidrato, Proteína, Salada"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL da Imagem (opcional)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={dishImage}
                      onChange={(e) => setDishImage(e.target.value)}
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                    <button type="button" className="px-4 py-3 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors">
                      <ImageIcon className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>

                {erroModal && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-3">{erroModal}</p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={fecharModal}
                  className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddDish}
                  disabled={!dishName.trim() || !dishCategory.trim() || salvando}
                  className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                >
                  {salvando && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingDish ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
