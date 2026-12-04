import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Calendar, MessageSquare, UserCog, TrendingUp, Loader2 } from 'lucide-react';
import { getAdminStats, getToken, mensagemDeErro, type AdminStats } from '../../services/api';

interface AdminDashboardVerticalProps {
  userRole: 'direcao' | 'superadmin';
}

export function AdminDashboardVertical({ userRole }: AdminDashboardVerticalProps) {
  const role = userRole;
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    getAdminStats(token)
      .then(setStats)
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  }, []);

  const gradientColor = role === 'direcao' ? 'from-orange-700 to-orange-800' : 'from-red-600 to-red-700';

  if (carregando) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
      </div>
    );
  }

  if (erro || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center text-red-700 text-sm">
        {erro || 'Não foi possível carregar as estatísticas.'}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gradient-to-r ${gradientColor} text-white rounded-3xl shadow-md p-6`}
      >
        <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <Users className="w-6 h-6 mb-2" />
            <p className="text-sm opacity-90">Alunos</p>
            <p className="text-3xl font-bold">{stats.alunos}</p>
          </div>
          <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <Calendar className="w-6 h-6 mb-2" />
            <p className="text-sm opacity-90">Cardápios</p>
            <p className="text-3xl font-bold">{stats.cardapios}</p>
          </div>
          <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <MessageSquare className="w-6 h-6 mb-2" />
            <p className="text-sm opacity-90">Comentários</p>
            <p className="text-3xl font-bold">{stats.comentarios}</p>
          </div>
          {role === 'superadmin' && (
            <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
              <UserCog className="w-6 h-6 mb-2" />
              <p className="text-sm opacity-90">Funcionários</p>
              <p className="text-3xl font-bold">{stats.funcionarios}</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Hoje */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 gap-4"
      >
        <div className="bg-white rounded-3xl shadow-md p-5">
          <p className="text-sm text-gray-600">Cardápios hoje</p>
          <p className="text-3xl font-bold text-gray-800">{stats.cardapiosHoje}</p>
        </div>
        <div className="bg-white rounded-3xl shadow-md p-5">
          <p className="text-sm text-gray-600">Comentários hoje</p>
          <p className="text-3xl font-bold text-gray-800">{stats.comentariosHoje}</p>
        </div>
      </motion.div>

      {/* Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl shadow-md p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-6 h-6 text-gray-600" />
          <h3 className="font-bold text-gray-800">Atividade Recente</h3>
        </div>
        <div className="space-y-3">
          {stats.atividade.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">Sem atividade recente.</p>
          ) : (
            stats.atividade.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{activity.acao}</p>
                  <p className="text-xs text-gray-600">{activity.usuario}</p>
                  <p className="text-xs text-gray-500 mt-1">{new Date(activity.data_hora).toLocaleString('pt-BR')}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
