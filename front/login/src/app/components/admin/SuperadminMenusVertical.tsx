import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Edit,
  Trash2,
  X,
  Coffee,
  UtensilsCrossed,
  Cookie,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import {
  getAdminPratos,
  getAdminCardapios,
  getAdminCardapioDetalhe,
  postAdminCardapio,
  putAdminCardapio,
  deleteAdminCardapio,
  getToken,
  mensagemDeErro,
  type PratoAdmin,
  type CardapioAdmin,
} from '../../services/api';

const REFEICOES = ['Café da manhã', 'Almoço', 'Lanche'] as const;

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

function formatDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function SuperadminMenusVertical() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewDate, setViewDate] = useState(new Date());

  const [pratosCatalogo, setPratosCatalogo] = useState<PratoAdmin[]>([]);
  const [cardapiosDoMes, setCardapiosDoMes] = useState<CardapioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<CardapioAdmin | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  const [menuRefeicao, setMenuRefeicao] = useState<typeof REFEICOES[number]>('Almoço');
  const [pratosSelecionados, setPratosSelecionados] = useState<Set<number>>(new Set());

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const dayNames = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const carregarMes = () => {
    const token = getToken();
    if (!token) return;
    setCarregando(true);
    setErro('');
    const mes = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    Promise.all([
      getAdminPratos(token),
      getAdminCardapios(token, { mes }),
    ])
      .then(([pratos, cardapios]) => {
        setPratosCatalogo(pratos);
        setCardapiosDoMes(cardapios);
      })
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  };

  useEffect(carregarMes, [currentDate.getFullYear(), currentDate.getMonth()]);

  const daysWithMenu = new Set(cardapiosDoMes.map(c => c.data_cardapio.slice(0, 10)));

  const hasMenuOnDate = (day: number) => {
    const dateStr = formatDateStr(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    return daysWithMenu.has(dateStr);
  };

  const isViewDateSelected = (day: number) => {
    return (
      day === viewDate.getDate() &&
      currentDate.getMonth() === viewDate.getMonth() &&
      currentDate.getFullYear() === viewDate.getFullYear()
    );
  };

  const getMenusForViewDate = () => {
    const dateStr = formatDateStr(viewDate);
    return cardapiosDoMes.filter(c => c.data_cardapio.slice(0, 10) === dateStr);
  };

  const previousMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  const handleSelectDate = (day: number) => setViewDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));

  const fecharModal = () => {
    setShowAddModal(false);
    setEditingMenu(null);
    setMenuRefeicao('Almoço');
    setPratosSelecionados(new Set());
    setErroModal('');
  };

  const abrirNovoModal = () => {
    fecharModal();
    setShowAddModal(true);
  };

  const abrirEdicaoModal = async (menu: CardapioAdmin) => {
    const token = getToken();
    if (!token) return;
    setEditingMenu(menu);
    setMenuRefeicao(menu.refeicao as typeof REFEICOES[number]);
    setShowAddModal(true);
    setErroModal('');
    try {
      const detalhe = await getAdminCardapioDetalhe(menu.id_cardapio, token);
      setPratosSelecionados(new Set(detalhe.pratos.map(p => p.id_prato)));
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    }
  };

  const togglePrato = (id: number) => {
    setPratosSelecionados(prev => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id); else novo.add(id);
      return novo;
    });
  };

  const handleSalvarMenu = async () => {
    const token = getToken();
    if (!token) return;
    if (pratosSelecionados.size === 0) {
      setErroModal('Selecione ao menos um prato.');
      return;
    }

    setSalvando(true);
    setErroModal('');
    try {
      if (editingMenu) {
        await putAdminCardapio(editingMenu.id_cardapio, Array.from(pratosSelecionados), token);
      } else {
        await postAdminCardapio(
          { data_cardapio: formatDateStr(viewDate), refeicao: menuRefeicao, id_pratos: Array.from(pratosSelecionados) },
          token
        );
      }
      fecharModal();
      carregarMes();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const handleDeleteMenu = async (menu: CardapioAdmin) => {
    const token = getToken();
    if (!token) return;
    if (!confirm('Tem certeza que deseja excluir este cardápio?')) return;
    try {
      await deleteAdminCardapio(menu.id_cardapio, token);
      carregarMes();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  };

  const menusForDate = getMenusForViewDate();

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Gerenciar Cardápios</h2>
        <p className="text-sm text-gray-600">Adicione e edite cardápios</p>
      </motion.div>

      {erro && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center text-red-700 text-sm">{erro}</div>
      )}

      {/* Compact Calendar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-3xl shadow-md p-5">
        <div className="flex items-center justify-between mb-4">
          <button onClick={previousMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h3 className="text-base font-semibold text-gray-800">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {carregando ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-orange-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map((day, i) => (
                <div key={i} className="text-center text-xs font-medium text-gray-600 py-1">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                <div key={`empty-${index}`} className="aspect-square" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const hasMenu = hasMenuOnDate(day);
                const isSelected = isViewDateSelected(day);
                return (
                  <button
                    key={day}
                    onClick={() => handleSelectDate(day)}
                    className={`aspect-square rounded-xl text-sm font-medium transition-all relative flex items-center justify-center
                      ${isSelected ? 'bg-orange-500 text-white shadow-lg' : hasMenu ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                  >
                    {day}
                    {hasMenu && !isSelected && (
                      <div className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2">
                        <div className="w-1 h-1 rounded-full bg-orange-500"></div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </motion.div>

      {/* Selected Date Info */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-3xl shadow-md p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              {viewDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
            </h3>
            <p className="text-sm text-gray-600">{menusForDate.length} cardápio(s)</p>
          </div>
          <button
            onClick={abrirNovoModal}
            className="px-4 py-2 bg-orange-500 text-white rounded-2xl font-medium transition-all hover:bg-orange-600 shadow-lg shadow-orange-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Adicionar
          </button>
        </div>

        <div className="space-y-3">
          {menusForDate.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Nenhum cardápio para esta data</p>
            </div>
          ) : (
            menusForDate.map((menu) => {
              const MealIcon = mealTypeIcons[menu.refeicao] ?? UtensilsCrossed;
              return (
                <div key={menu.id_cardapio} className={`rounded-2xl p-4 ${mealTypeColors[menu.refeicao] ?? 'bg-gray-100 text-gray-700'}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                        <MealIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{menu.refeicao}</h4>
                        <p className="text-sm text-gray-600 mt-1">{menu.pratos || 'Nenhum prato vinculado'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => abrirEdicaoModal(menu)} className="p-2 hover:bg-white/50 rounded-xl transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteMenu(menu)} className="p-2 hover:bg-white/50 rounded-xl transition-colors text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingMenu ? 'Editar Cardápio' : 'Adicionar Cardápio'}
                </h3>
                <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                Data: {viewDate.toLocaleDateString('pt-BR')}
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Refeição</label>
                  <select
                    value={menuRefeicao}
                    onChange={(e) => setMenuRefeicao(e.target.value as typeof REFEICOES[number])}
                    disabled={!!editingMenu}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-60"
                  >
                    {REFEICOES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pratos do catálogo ({pratosSelecionados.size} selecionado{pratosSelecionados.size !== 1 ? 's' : ''})
                  </label>
                  <div className="max-h-56 overflow-y-auto space-y-2 border border-gray-200 rounded-2xl p-3">
                    {pratosCatalogo.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Nenhum prato cadastrado. Cadastre pratos em "Gerenciar Pratos" primeiro.
                      </p>
                    ) : (
                      pratosCatalogo.map(prato => (
                        <label key={prato.id_prato} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pratosSelecionados.has(prato.id_prato)}
                            onChange={() => togglePrato(prato.id_prato)}
                            className="w-4 h-4 accent-orange-500"
                          />
                          <span className="text-sm text-gray-800">{prato.nome}</span>
                          {prato.categoria && <span className="text-xs text-gray-400">({prato.categoria})</span>}
                        </label>
                      ))
                    )}
                  </div>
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
                  onClick={handleSalvarMenu}
                  disabled={pratosSelecionados.size === 0 || salvando}
                  className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                >
                  {salvando && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingMenu ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
