import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, UserCheck, Search, Plus, Edit, X, UserCog, Mail, Loader2 } from 'lucide-react';
import {
  getAdminAlunos,
  patchAlunoStatus,
  getAdminFuncionarios,
  postAdminFuncionario,
  putAdminFuncionario,
  getToken,
  mensagemDeErro,
  type AlunoAdmin,
  type FuncionarioAdmin,
} from '../../services/api';

const roleLabels: Record<string, string> = {
  refeicao: 'Refeitório',
  direcao: 'Direção',
  superadmin: 'Superadmin',
};

export function UserManagementVertical() {
  const [activeTab, setActiveTab] = useState<'students' | 'staff'>('students');
  const [searchTerm, setSearchTerm] = useState('');

  const [students, setStudents] = useState<AlunoAdmin[]>([]);
  const [staff, setStaff] = useState<FuncionarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<FuncionarioAdmin | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<'refeicao' | 'direcao'>('refeicao');
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  const carregarDados = () => {
    const token = getToken();
    if (!token) return;
    setCarregando(true);
    Promise.all([getAdminAlunos(token), getAdminFuncionarios(token)])
      .then(([alunosResp, funcResp]) => {
        setStudents(alunosResp);
        setStaff(funcResp);
      })
      .catch(err => setErro(mensagemDeErro(err)))
      .finally(() => setCarregando(false));
  };

  useEffect(carregarDados, []);

  const filteredStudents = students.filter(student =>
    student.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.curso.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStaff = staff.filter(s =>
    s.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleStudentActive = async (student: AlunoAdmin) => {
    const token = getToken();
    if (!token) return;
    try {
      await patchAlunoStatus(student.id_aluno, student.status ? 0 : 1, token);
      carregarDados();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  };

  const handleToggleStaffActive = async (member: FuncionarioAdmin) => {
    const token = getToken();
    if (!token) return;
    try {
      await putAdminFuncionario(member.id_funcionario, { perfil: member.perfil, status: member.status ? 0 : 1 }, token);
      carregarDados();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  };

  const fecharModal = () => {
    setShowAddStaffModal(false);
    setEditingStaff(null);
    setStaffName('');
    setStaffEmail('');
    setStaffPassword('');
    setStaffRole('refeicao');
    setErroModal('');
  };

  const abrirEdicao = (member: FuncionarioAdmin) => {
    setEditingStaff(member);
    setStaffRole(member.perfil === 'superadmin' ? 'direcao' : member.perfil);
    setShowAddStaffModal(true);
  };

  const handleSalvarStaff = async () => {
    const token = getToken();
    if (!token) return;
    setSalvando(true);
    setErroModal('');
    try {
      if (editingStaff) {
        await putAdminFuncionario(editingStaff.id_funcionario, { perfil: staffRole, status: editingStaff.status }, token);
      } else {
        await postAdminFuncionario(
          { nome: staffName.trim(), email: staffEmail.trim(), senha: staffPassword, perfil: staffRole },
          token
        );
      }
      fecharModal();
      carregarDados();
    } catch (err) {
      setErroModal(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Gerenciar Pessoas</h2>
        <p className="text-sm text-gray-600">Gerencie alunos e funcionários do sistema</p>
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-3">
        <button
          onClick={() => { setActiveTab('students'); setSearchTerm(''); }}
          className={`flex-1 px-6 py-4 rounded-3xl font-semibold transition-all shadow-md ${activeTab === 'students' ? 'bg-orange-500 text-white shadow-orange-500/30' : 'bg-white text-gray-700'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Users className="w-5 h-5" />
            <span>Alunos ({students.length})</span>
          </div>
        </button>
        <button
          onClick={() => { setActiveTab('staff'); setSearchTerm(''); }}
          className={`flex-1 px-6 py-4 rounded-3xl font-semibold transition-all shadow-md ${activeTab === 'staff' ? 'bg-orange-500 text-white shadow-orange-500/30' : 'bg-white text-gray-700'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <UserCheck className="w-5 h-5" />
            <span>Funcionários ({staff.length})</span>
          </div>
        </button>
      </motion.div>

      {/* Search and Add */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-3xl shadow-md p-4">
        <div className="flex gap-3 mb-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={activeTab === 'students' ? 'Buscar alunos...' : 'Buscar funcionários...'}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
          </div>
          {activeTab === 'staff' && (
            <button
              onClick={() => { fecharModal(); setShowAddStaffModal(true); }}
              className="px-4 py-3 bg-orange-500 text-white rounded-2xl font-medium transition-all hover:bg-orange-600 shadow-lg shadow-orange-500/30 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Novo</span>
            </button>
          )}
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

      {/* Students List */}
      {!carregando && !erro && activeTab === 'students' && (
        <div className="space-y-3">
          {filteredStudents.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-8">Nenhum aluno encontrado.</p>
          ) : (
            filteredStudents.map((student, index) => (
              <motion.div
                key={student.id_aluno}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (index * 0.05) }}
                className="bg-white rounded-3xl shadow-md p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{student.nome}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {student.email}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-lg font-medium">{student.curso}</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-medium">{student.ano}º ano</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${student.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {student.status ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <button
                  onClick={() => handleToggleStudentActive(student)}
                  className={`w-full px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${student.status ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                >
                  {student.status ? 'Desativar Conta' : 'Ativar Conta'}
                </button>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Staff List */}
      {!carregando && !erro && activeTab === 'staff' && (
        <div className="space-y-3">
          {filteredStaff.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-8">Nenhum funcionário encontrado.</p>
          ) : (
            filteredStaff.map((member, index) => (
              <motion.div
                key={member.id_funcionario}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (index * 0.05) }}
                className="bg-white rounded-3xl shadow-md p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
                      <UserCog className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{member.nome}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {member.email}
                      </p>
                      <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-lg font-medium ${member.perfil === 'direcao' ? 'bg-orange-100 text-orange-700' : member.perfil === 'superadmin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {roleLabels[member.perfil] ?? member.perfil}
                      </span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${member.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {member.status ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {member.perfil !== 'superadmin' && (
                    <button
                      onClick={() => abrirEdicao(member)}
                      className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
                  )}
                  {member.perfil !== 'superadmin' && (
                    <button
                      onClick={() => handleToggleStaffActive(member)}
                      className={`flex-1 px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${member.status ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                    >
                      {member.status ? 'Desativar' : 'Ativar'}
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Add/Edit Staff Modal */}
      <AnimatePresence>
        {showAddStaffModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">{editingStaff ? 'Editar Funcionário' : 'Novo Funcionário'}</h3>
                <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                {!editingStaff && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
                      <input
                        type="text"
                        value={staffName}
                        onChange={(e) => setStaffName(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Nome do funcionário"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={staffEmail}
                        onChange={(e) => setStaffEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="email@etec.sp.gov.br"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Senha provisória</label>
                      <input
                        type="password"
                        value={staffPassword}
                        onChange={(e) => setStaffPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Mínimo 6 caracteres"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as 'refeicao' | 'direcao')}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="refeicao">Refeitório</option>
                    <option value="direcao">Direção</option>
                  </select>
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
                  onClick={handleSalvarStaff}
                  disabled={salvando || (!editingStaff && (!staffName.trim() || !staffEmail.trim() || staffPassword.length < 6))}
                  className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                >
                  {salvando && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingStaff ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
