import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, GraduationCap, Calendar, Clock, Coffee, UtensilsCrossed, Cookie, Lock, ArrowLeft, Save, Camera, X, Loader2 } from 'lucide-react';
import {
  putMinhasRefeicoes,
  putMinhaSenha,
  postMinhaFoto,
  getToken,
  mensagemDeErro,
  mealIdToLabel,
  mealLabelToId,
} from '../services/api';

interface StudentProfileProps {
  student: {
    name: string;
    email: string;
    course: string;
    year: string;
    period: string;
    meals: string[];
    fotoUrl?: string | null;
  };
  onBack: () => void;
  onUpdateMeals: (meals: string[]) => void;
  onUpdateFoto?: (fotoUrl: string) => void;
  onLogout: () => void;
}

export function StudentProfile({ student, onBack, onUpdateMeals, onUpdateFoto, onLogout }: StudentProfileProps) {
  const [selectedMeals, setSelectedMeals] = useState<string[]>(student.meals);
  const [salvandoRefeicoes, setSalvandoRefeicoes] = useState(false);
  const [mensagemRefeicoes, setMensagemRefeicoes] = useState('');
  const [erroRefeicoes, setErroRefeicoes] = useState('');

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [erroSenha, setErroSenha] = useState('');
  const [sucessoSenha, setSucessoSenha] = useState('');

  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState('');
  const inputFotoRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = getToken();
    if (!token) return;

    // Preview local imediato, enquanto o upload real acontece
    const reader = new FileReader();
    reader.onloadend = () => setFotoPreview(reader.result as string);
    reader.readAsDataURL(file);

    setEnviandoFoto(true);
    setErroFoto('');
    try {
      const resposta = await postMinhaFoto(file, token);
      onUpdateFoto?.(resposta.foto_url);
    } catch (err) {
      setErroFoto(mensagemDeErro(err));
      setFotoPreview(null);
    } finally {
      setEnviandoFoto(false);
    }
  };

  const meals = [
    { id: 'breakfast', label: 'Café da manhã', icon: Coffee },
    { id: 'lunch', label: 'Almoço', icon: UtensilsCrossed },
    { id: 'snack', label: 'Lanche', icon: Cookie },
  ];

  const toggleMeal = (mealId: string) => {
    setSelectedMeals(prev =>
      prev.includes(mealId)
        ? prev.filter(m => m !== mealId)
        : [...prev, mealId]
    );
  };

  const handleSaveChanges = async () => {
    const token = getToken();
    if (!token) return;

    if (selectedMeals.length === 0) {
      setErroRefeicoes('Selecione pelo menos uma refeição.');
      return;
    }

    setSalvandoRefeicoes(true);
    setErroRefeicoes('');
    setMensagemRefeicoes('');
    try {
      const refeicoesBackend = selectedMeals.map(id => mealIdToLabel[id]).filter(Boolean);
      await putMinhasRefeicoes(refeicoesBackend, token);
      onUpdateMeals(selectedMeals);
      setMensagemRefeicoes('Alterações salvas com sucesso!');
    } catch (err) {
      setErroRefeicoes(mensagemDeErro(err));
    } finally {
      setSalvandoRefeicoes(false);
    }
  };

  const fecharModalSenha = () => {
    setShowPasswordModal(false);
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmarNovaSenha('');
    setErroSenha('');
    setSucessoSenha('');
  };

  const handleTrocarSenha = async () => {
    const token = getToken();
    if (!token) return;

    if (novaSenha !== confirmarNovaSenha) {
      setErroSenha('As senhas não coincidem.');
      return;
    }
    if (novaSenha.length < 6) {
      setErroSenha('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setSalvandoSenha(true);
    setErroSenha('');
    try {
      await putMinhaSenha(senhaAtual, novaSenha, token);
      setSucessoSenha('Senha atualizada com sucesso!');
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarNovaSenha('');
    } catch (err) {
      setErroSenha(mensagemDeErro(err));
    } finally {
      setSalvandoSenha(false);
    }
  };

  // mealLabelToId não é usado diretamente aqui, mas é reexportado
  // via api.ts para manter simetria com o restante do app.
  void mealLabelToId;

  const fotoExibida = fotoPreview ?? student.fotoUrl ?? null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-md p-8 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar with Upload */}
            <div className="relative">
              {fotoExibida ? (
                <img
                  src={fotoExibida}
                  alt={student.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-orange-200"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
                  <User className="w-12 h-12 text-white" />
                </div>
              )}

              {/* Upload Button */}
              <label
                htmlFor="profile-upload"
                className="absolute bottom-0 right-0 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-orange-600 transition-colors shadow-lg"
              >
                {enviandoFoto ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Camera className="w-4 h-4 text-white" />}
                <input
                  ref={inputFotoRef}
                  id="profile-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={enviandoFoto}
                  className="hidden"
                />
              </label>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{student.name}</h2>
              <p className="text-gray-600 text-sm">Estudante</p>
              <p className="text-xs text-gray-500 mt-2">Clique no ícone da câmera para alterar a foto (JPG, PNG ou WEBP, até 5MB)</p>
              {erroFoto && <p className="text-xs text-red-600 mt-1">{erroFoto}</p>}
            </div>
          </div>
        </motion.div>

        {/* Personal Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-md p-8 mb-6"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Informações Pessoais</h3>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <Mail className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-xs text-gray-600">Email Institucional</p>
                <p className="font-medium text-gray-800">{student.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <GraduationCap className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-xs text-gray-600">Curso</p>
                <p className="font-medium text-gray-800">{student.course}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <Calendar className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-xs text-gray-600">Ano</p>
                  <p className="font-medium text-gray-800">{student.year}º ano</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <Clock className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-xs text-gray-600">Período</p>
                  <p className="font-medium text-gray-800 capitalize">{student.period}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Meals Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-md p-8 mb-6"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Refeições Consumidas</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {meals.map((meal) => (
              <motion.button
                key={meal.id}
                type="button"
                onClick={() => toggleMeal(meal.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3
                  ${selectedMeals.includes(meal.id)
                    ? 'border-orange-500 bg-orange-50 shadow-md'
                    : 'border-gray-300 bg-white hover:border-orange-300'
                  }
                `}
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                  ${selectedMeals.includes(meal.id) ? 'bg-orange-500' : 'bg-gray-100'}
                `}>
                  <meal.icon
                    className={`w-5 h-5 ${selectedMeals.includes(meal.id) ? 'text-white' : 'text-gray-600'}`}
                  />
                </div>
                <span className={`text-sm font-medium ${selectedMeals.includes(meal.id) ? 'text-orange-700' : 'text-gray-700'}`}>
                  {meal.label}
                </span>
              </motion.button>
            ))}
          </div>

          {erroRefeicoes && <p className="text-sm text-red-600 mb-3">{erroRefeicoes}</p>}
          {mensagemRefeicoes && <p className="text-sm text-green-600 mb-3">{mensagemRefeicoes}</p>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSaveChanges}
            disabled={salvandoRefeicoes}
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:from-orange-600 hover:to-orange-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {salvandoRefeicoes ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Salvar Alterações
          </motion.button>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="space-y-4"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onBack}
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:from-orange-600 hover:to-orange-700 transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar ao Cardápio
          </motion.button>

          <button
            onClick={() => setShowPasswordModal(true)}
            className="w-full py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-orange-500 hover:text-orange-600 transition-all flex items-center justify-center gap-2"
          >
            <Lock className="w-5 h-5" />
            Alterar Senha
          </button>

          <button
            onClick={onLogout}
            className="w-full py-3 bg-red-50 border-2 border-red-300 text-red-600 font-semibold rounded-xl hover:bg-red-100 transition-all"
          >
            Sair da Conta
          </button>
        </motion.div>
      </div>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Alterar Senha</h3>
                <button onClick={fecharModalSenha} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Senha atual</label>
                  <input
                    type="password"
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nova senha</label>
                  <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar nova senha</label>
                  <input
                    type="password"
                    value={confirmarNovaSenha}
                    onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {erroSenha && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-3">{erroSenha}</p>}
                {sucessoSenha && <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-2xl p-3">{sucessoSenha}</p>}
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={fecharModalSenha} className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-2xl font-medium transition-colors">
                  Fechar
                </button>
                <button
                  onClick={handleTrocarSenha}
                  disabled={!senhaAtual || !novaSenha || !confirmarNovaSenha || salvandoSenha}
                  className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                >
                  {salvandoSenha && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
