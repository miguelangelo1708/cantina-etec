import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  UtensilsCrossed,
  UserCog,
  Shield,
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowLeft,
  GraduationCap,
  Calendar,
  Clock,
  Coffee,
  Check,
  LayoutDashboard,
  MessageSquare,
  Users,
  ChefHat,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Megaphone
} from 'lucide-react';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import {
  login as apiLogin,
  cadastro as apiCadastro,
  recuperarSenha as apiRecuperarSenha,
  getPerfil,
  mensagemDeErro,
  mealIdToLabel,
  mealLabelToId,
  mapPerfilBackendParaFrontend,
  type PerfilResponse,
} from './services/api';
import { Header } from './components/Header';
import { StudentDashboard } from './components/StudentDashboard';
import { StudentProfile } from './components/StudentProfile';
import { HistoryPage } from './components/HistoryPage';
import { CalendarView } from './components/CalendarView';
import { ProfileHeader } from './components/shared/ProfileHeader';
import { BottomNav } from './components/shared/BottomNav';
import { CafeteriaDashboardVertical } from './components/cafeteria/CafeteriaDashboardVertical';
import { MenuManagementVertical } from './components/cafeteria/MenuManagementVertical';
import { CafeteriaCalendarVertical } from './components/cafeteria/CafeteriaCalendarVertical';
import { CommentsViewVertical } from './components/cafeteria/CommentsViewVertical';
import { DishManagementVertical } from './components/cafeteria/DishManagementVertical';
import { AdminDashboardVertical } from './components/admin/AdminDashboardVertical';
import { ModerationViewVertical } from './components/admin/ModerationViewVertical';
import { SuperadminMenusVertical } from './components/admin/SuperadminMenusVertical';
import { DishCatalogVertical } from './components/admin/DishCatalogVertical';
import { UserManagementVertical } from './components/admin/UserManagementVertical';
import { AvisosManagementVertical } from './components/admin/AvisosManagementVertical';

type UserProfile = 'aluno' | 'refeitorio' | 'direcao' | 'superadmin' | null;
type View = 'login' | 'register' | 'forgot-password';
type AppView = 'dashboard' | 'profile' | 'history' | 'calendar';
type CafeteriaView = 'dashboard' | 'menus' | 'calendar' | 'comments' | 'dishes';
type AdminView = 'dashboard' | 'moderation' | 'menus' | 'dishes' | 'users' | 'avisos';

const profiles = [
  { id: 'aluno' as const, name: 'Aluno', icon: User, color: 'bg-orange-500' },
  { id: 'refeitorio' as const, name: 'Refeitório', icon: UtensilsCrossed, color: 'bg-orange-600' },
  { id: 'direcao' as const, name: 'Direção', icon: UserCog, color: 'bg-orange-700' },
  { id: 'superadmin' as const, name: 'Superadmin', icon: ShieldCheck, color: 'bg-red-600' },
];

export default function App() {
  // Auth states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<View>('login');
  const [selectedProfile, setSelectedProfile] = useState<UserProfile>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginInfo, setLoginInfo] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [restaurandoSessao, setRestaurandoSessao] = useState(true);

  // Register form states
  const [fullName, setFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const [period, setPeriod] = useState('');
  const [meals, setMeals] = useState<string[]>([]);
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  // Forgot password state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  // Student app states
  const [appView, setAppView] = useState<AppView>('dashboard');
  const [studentData, setStudentData] = useState({
    name: 'João Silva',
    email: 'joao.silva@aluno.cps.sp.gov.br',
    course: 'Desenvolvimento de Sistemas',
    year: '2',
    period: 'manhã',
    meals: ['breakfast', 'lunch'],
    fotoUrl: null as string | null,
  });

  // Cafeteria app states
  const [cafeteriaView, setCafeteriaView] = useState<CafeteriaView>('dashboard');
  const [cafeteriaUser, setCafeteriaUser] = useState({
    name: 'Maria Costa',
  });

  // Admin app states (direção and superadmin)
  const [adminView, setAdminView] = useState<AdminView>('dashboard');
  const [adminUser, setAdminUser] = useState({
    name: 'Ana Diretora',
  });

  // Aplica os dados retornados pela API nos estados certos,
  // dependendo de qual perfil fez login.
  const aplicarDadosPosLogin = (
    perfilFrontend: 'aluno' | 'refeitorio' | 'direcao' | 'superadmin',
    dados: PerfilResponse
  ) => {
    setSelectedProfile(perfilFrontend);

    if (perfilFrontend === 'aluno') {
      setStudentData({
        name: dados.nome,
        email: dados.email,
        course: dados.curso || '',
        year: dados.ano ? String(dados.ano) : '',
        period: dados.periodo || '',
        meals: (dados.refeicoes || []).map(label => mealLabelToId[label]).filter(Boolean),
        fotoUrl: dados.foto_url ?? null,
      });
    } else if (perfilFrontend === 'refeitorio') {
      setCafeteriaUser({ name: dados.nome });
    } else {
      setAdminUser({ name: dados.nome });
    }

    setIsLoggedIn(true);
  };

  // Ao abrir o app, verifica se já existe um token salvo de uma
  // sessão anterior e tenta restaurá-la automaticamente.
  useEffect(() => {
    const tokenSalvo = localStorage.getItem('cardapio_token');

    if (!tokenSalvo) {
      setRestaurandoSessao(false);
      return;
    }

    getPerfil(tokenSalvo)
      .then(dados => {
        const perfilFrontend = mapPerfilBackendParaFrontend(dados.perfil);
        aplicarDadosPosLogin(perfilFrontend, dados);
      })
      .catch(() => {
        // Token expirado ou inválido — limpa a sessão guardada
        localStorage.removeItem('cardapio_token');
      })
      .finally(() => setRestaurandoSessao(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginInfo('');

    if (!selectedProfile) {
      setLoginError('Selecione um perfil antes de entrar.');
      return;
    }

    setLoginLoading(true);
    try {
      const resposta = await apiLogin(email.trim(), password);

      // Salva a sessão (localStorage = lembrar; senão sessionStorage)
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('cardapio_token', resposta.token);

      const perfilFrontend = mapPerfilBackendParaFrontend(resposta.perfil);

      // Busca os dados completos do usuário (curso, refeições, etc.)
      const dadosPerfil = await getPerfil(resposta.token);
      aplicarDadosPosLogin(perfilFrontend, dadosPerfil);
    } catch (err) {
      setLoginError(mensagemDeErro(err));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');

    if (meals.length === 0) {
      setRegisterError('Selecione pelo menos uma refeição que você consome.');
      return;
    }
    if (registerPassword !== confirmPassword) {
      setRegisterError('As senhas não coincidem.');
      return;
    }

    setRegisterLoading(true);
    try {
      await apiCadastro({
        nome: fullName,
        email: registerEmail.trim(),
        senha: registerPassword,
        data_nascimento: birthDate,
        curso: course,
        ano: Number(year),
        periodo: period,
        refeicoes: meals.map(id => mealIdToLabel[id]).filter(Boolean),
      });

      // Não faz login automático — o backend exige confirmação de
      // email antes do primeiro login.
      setCurrentView('login');
      setLoginInfo('Cadastro realizado! Verifique seu email institucional e confirme sua conta antes de entrar.');
      setFullName('');
      setRegisterEmail('');
      setBirthDate('');
      setCourse('');
      setYear('');
      setPeriod('');
      setMeals([]);
      setRegisterPassword('');
      setConfirmPassword('');
    } catch (err) {
      setRegisterError(mensagemDeErro(err));
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    setRecoverySuccess('');

    setRecoveryLoading(true);
    try {
      await apiRecuperarSenha(recoveryEmail.trim());
      setRecoverySuccess('Se esse email estiver cadastrado, você receberá um link de recuperação em instantes.');
      setRecoveryEmail('');
    } catch (err) {
      setRecoveryError(mensagemDeErro(err));
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('cardapio_token');
    sessionStorage.removeItem('cardapio_token');
    setIsLoggedIn(false);
    setCurrentView('login');
    setSelectedProfile(null);
    setEmail('');
    setPassword('');
    setAppView('dashboard');
    setCafeteriaView('dashboard');
    setAdminView('dashboard');
  };

  const handleUpdateMeals = (newMeals: string[]) => {
    setStudentData({ ...studentData, meals: newMeals });
  };

  const handleUpdateFoto = (fotoUrl: string) => {
    setStudentData(prev => ({ ...prev, fotoUrl }));
  };

  const toggleMeal = (meal: string) => {
    setMeals(prev =>
      prev.includes(meal)
        ? prev.filter(m => m !== meal)
        : [...prev, meal]
    );
  };

  const isEmailValid = registerEmail.endsWith('@aluno.cps.sp.gov.br');
  const passwordsMatch = registerPassword === confirmPassword && confirmPassword.length > 0;
  const isRecoveryEmailValid = recoveryEmail.endsWith('@aluno.cps.sp.gov.br');

  const emailPlaceholder =
    selectedProfile === 'aluno' ? 'seunome@aluno.cps.sp.gov.br'
    : selectedProfile === 'refeitorio' ? 'funcionario@etec.sp.gov.br'
    : selectedProfile === 'direcao' ? 'diretor@etec.sp.gov.br'
    : selectedProfile === 'superadmin' ? 'admin@etec.sp.gov.br'
    : 'seu@email.com';

  // Enquanto verifica se há uma sessão salva, mostra um loading
  // simples em vez de piscar a tela de login por um instante.
  if (restaurandoSessao) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-orange-600 via-orange-500 to-amber-400">
        <Loader2 className="w-10 h-10 text-white animate-spin" />
      </div>
    );
  }

  // If logged in as student, show student interface
  if (isLoggedIn && selectedProfile === 'aluno') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header
          userName={studentData.name}
          onHistoryClick={() => setAppView('history')}
          onCalendarClick={() => setAppView('calendar')}
          onHomeClick={() => setAppView('dashboard')}
          onProfileClick={() => setAppView('profile')}
          onLogout={handleLogout}
        />

        <AnimatePresence mode="wait">
          {appView === 'dashboard' && (
            <StudentDashboard
              key="dashboard"
              studentName={studentData.name}
              studentMeals={studentData.meals}
              studentPeriod={studentData.period}
            />
          )}
          {appView === 'profile' && (
            <StudentProfile
              key="profile"
              student={studentData}
              onBack={() => setAppView('dashboard')}
              onUpdateMeals={handleUpdateMeals}
              onUpdateFoto={handleUpdateFoto}
              onLogout={handleLogout}
            />
          )}
          {appView === 'history' && (
            <HistoryPage
              key="history"
              onBack={() => setAppView('dashboard')}
            />
          )}
          {appView === 'calendar' && (
            <CalendarView
              key="calendar"
              onBack={() => setAppView('dashboard')}
              studentMeals={studentData.meals}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // If logged in as cafeteria, show cafeteria interface
  if (isLoggedIn && selectedProfile === 'refeitorio') {
    const cafeteriaMenuItems = [
      { id: 'dashboard', name: 'Painel', icon: LayoutDashboard },
      { id: 'menus', name: 'Cardápios', icon: Calendar },
      { id: 'dishes', name: 'Pratos', icon: ChefHat },
      { id: 'calendar', name: 'Calendário', icon: Calendar },
      { id: 'comments', name: 'Comentários', icon: MessageSquare },
    ];

    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
        <ProfileHeader
          userName={cafeteriaUser.name}
          userRole="refeitorio"
          onLogout={handleLogout}
        />

        <main className="max-w-4xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            {cafeteriaView === 'dashboard' && <CafeteriaDashboardVertical key="dashboard" />}
            {cafeteriaView === 'menus' && <MenuManagementVertical key="menus" />}
            {cafeteriaView === 'dishes' && <DishManagementVertical key="dishes" />}
            {cafeteriaView === 'calendar' && <CafeteriaCalendarVertical key="calendar" />}
            {cafeteriaView === 'comments' && <CommentsViewVertical key="comments" />}
          </AnimatePresence>
        </main>

        <BottomNav
          items={cafeteriaMenuItems.map(item => ({ view: item.id, icon: item.icon, label: item.name }))}
          activeView={cafeteriaView}
          onViewChange={(view) => setCafeteriaView(view as CafeteriaView)}
        />
      </div>
    );
  }

  // If logged in as direção or superadmin, show admin interface
  if (isLoggedIn && (selectedProfile === 'direcao' || selectedProfile === 'superadmin')) {
    const direcaoMenuItems = [
      { id: 'dashboard', name: 'Painel', icon: LayoutDashboard },
      { id: 'moderation', name: 'Moderação', icon: MessageSquare },
      { id: 'avisos', name: 'Avisos', icon: Megaphone },
    ];

    const superadminMenuItems = [
      { id: 'dashboard', name: 'Painel', icon: LayoutDashboard },
      { id: 'moderation', name: 'Moderação', icon: MessageSquare },
      { id: 'menus', name: 'Cardápios', icon: Calendar },
      { id: 'dishes', name: 'Pratos', icon: ChefHat },
      { id: 'users', name: 'Pessoas', icon: Users },
      { id: 'avisos', name: 'Avisos', icon: Megaphone },
    ];

    const menuItems = selectedProfile === 'direcao' ? direcaoMenuItems : superadminMenuItems;

    return (
      <div className={`min-h-screen bg-gradient-to-b ${selectedProfile === 'superadmin' ? 'from-red-50' : 'from-orange-50'} to-white`}>
        <ProfileHeader
          userName={adminUser.name}
          userRole={selectedProfile}
          onLogout={handleLogout}
        />

        <main className="max-w-4xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            {adminView === 'dashboard' && <AdminDashboardVertical key="dashboard" userRole={selectedProfile} />}
            {adminView === 'moderation' && <ModerationViewVertical key="moderation" userRole={selectedProfile} />}
            {adminView === 'menus' && selectedProfile === 'superadmin' && <SuperadminMenusVertical key="menus" />}
            {adminView === 'dishes' && selectedProfile === 'superadmin' && <DishCatalogVertical key="dishes" />}
            {adminView === 'users' && selectedProfile === 'superadmin' && <UserManagementVertical key="users" />}
            {adminView === 'avisos' && <AvisosManagementVertical key="avisos" />}
          </AnimatePresence>
        </main>

        <BottomNav
          items={menuItems.map(item => ({ view: item.id, icon: item.icon, label: item.name }))}
          activeView={adminView}
          onViewChange={(view) => setAdminView(view as AdminView)}
        />
      </div>
    );
  }

  // Login/Register/Forgot Password screens
  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden">
      {/* Background Image - Desktop only */}
      <div className="hidden lg:block absolute inset-0 z-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1675999656701-c141e77262c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
          alt="Modern school cafeteria"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600/95 via-orange-500/90 to-amber-500/80" />
      </div>

      {/* Mobile gradient background */}
      <div className="lg:hidden absolute inset-0 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-400" />

      {/* Main Container */}
      <motion.div
        key={currentView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md mx-4 lg:max-w-5xl lg:mx-8"
      >
        <AnimatePresence mode="wait">
          {currentView === 'login' ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden lg:grid lg:grid-cols-2">
          {/* Left Side - Branding (Desktop) */}
          <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-orange-600 to-orange-700 text-white">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-center"
            >
              <div className="mb-8">
                <div className="w-32 h-32 mx-auto bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mb-6">
                  <UtensilsCrossed className="w-16 h-16" strokeWidth={1.5} />
                </div>
                <h1 className="text-4xl font-bold mb-3">Cardápio Carandiru</h1>
                <p className="text-orange-100 text-lg">Sistema de Gestão de Refeitório Escolar</p>
              </div>
              <div className="space-y-3 text-left max-w-sm">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-2" />
                  <p className="text-orange-50">Organize cardápios de forma eficiente</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-2" />
                  <p className="text-orange-50">Acompanhe a alimentação escolar</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-2" />
                  <p className="text-orange-50">Gestão integrada e moderna</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Login Form */}
          <div className="p-8 lg:p-12">
            {/* Logo - Mobile */}
            <div className="lg:hidden text-center mb-8">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <UtensilsCrossed className="w-10 h-10 text-white" strokeWidth={1.5} />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Cardápio Carandiru</h1>
              <p className="text-sm text-gray-600 mt-1">Gestão de Refeitório Escolar</p>
            </div>

            <div className="mb-8 lg:mb-6 lg:mt-0">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Bem-vindo!</h2>
              <p className="text-gray-600">Selecione seu perfil para continuar</p>
            </div>

            {/* Profile Selection */}
            <div className="mb-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                {profiles.map((profile) => (
                  <motion.button
                    key={profile.id}
                    onClick={() => setSelectedProfile(profile.id)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      relative p-4 rounded-xl border-2 transition-all duration-300
                      ${selectedProfile === profile.id
                        ? 'border-orange-500 bg-orange-50 shadow-lg shadow-orange-100'
                        : 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-md'
                      }
                    `}
                  >
                    <div className={`
                      w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2
                      ${selectedProfile === profile.id ? profile.color : 'bg-gray-100'}
                      transition-colors duration-300
                    `}>
                      <profile.icon
                        className={`w-6 h-6 ${selectedProfile === profile.id ? 'text-white' : 'text-gray-600'}`}
                        strokeWidth={2}
                      />
                    </div>
                    <p className={`text-sm font-medium ${selectedProfile === profile.id ? 'text-orange-700' : 'text-gray-700'}`}>
                      {profile.name}
                    </p>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Login Form */}
            <AnimatePresence>
              {selectedProfile && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={emailPlaceholder}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                    {selectedProfile === 'aluno' && (
                      <p className="mt-2 text-xs text-gray-500">
                        Use seu email institucional @aluno.cps.sp.gov.br
                      </p>
                    )}
                    {(selectedProfile === 'refeitorio' || selectedProfile === 'direcao' || selectedProfile === 'superadmin') && (
                      <p className="mt-2 text-xs text-gray-500">
                        Use seu email institucional
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Digite sua senha"
                        className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                        Lembrar acesso
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setCurrentView('forgot-password')}
                      className="text-sm text-orange-600 hover:text-orange-700 font-medium transition-colors"
                    >
                      Esqueci minha senha
                    </button>
                  </div>

                  {/* Mensagens de erro/sucesso do login */}
                  {loginInfo && (
                    <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-green-700">{loginInfo}</p>
                    </div>
                  )}
                  {loginError && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{loginError}</p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    whileHover={{ scale: loginLoading ? 1 : 1.02 }}
                    whileTap={{ scale: loginLoading ? 1 : 0.98 }}
                    disabled={loginLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {loginLoading ? 'Entrando...' : 'Entrar'}
                  </motion.button>

                  {/* Create Account Link - Only for Aluno */}
                  {selectedProfile === 'aluno' && (
                    <div className="text-center pt-2">
                      <p className="text-sm text-gray-600">
                        Não tem uma conta?{' '}
                        <button
                          type="button"
                          onClick={() => setCurrentView('register')}
                          className="text-orange-600 hover:text-orange-700 font-semibold transition-colors hover:underline"
                        >
                          Criar conta
                        </button>
                      </p>
                    </div>
                  )}
                </motion.form>
              )}
            </AnimatePresence>

            {!selectedProfile && (
              <div className="text-center text-sm text-gray-500 mt-8">
                Selecione um perfil acima para fazer login
              </div>
            )}
          </div>
        </div>
            </motion.div>
          ) : currentView === 'register' ? (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 lg:p-12">
                {/* Logo */}
                <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                    <UtensilsCrossed className="w-10 h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-800">Cardápio Carandiru</h1>
                  <p className="text-sm text-gray-600 mt-1">Criar Nova Conta</p>
                </div>

                {/* Back to Login */}
                <button
                  onClick={() => setCurrentView('login')}
                  className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors mb-6"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar para Login
                </button>

                {/* Register Form */}
                <form onSubmit={handleRegister} className="space-y-5">
                  {/* Full Name */}
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                      Nome Completo
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Digite seu nome completo"
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Email with validation */}
                  <div>
                    <label htmlFor="registerEmail" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Institucional
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="registerEmail"
                        type="email"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        placeholder="seunome@aluno.cps.sp.gov.br"
                        className={`w-full pl-12 pr-12 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                          registerEmail && isEmailValid
                            ? 'border-green-500 focus:ring-green-500'
                            : registerEmail
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-orange-500'
                        }`}
                        required
                      />
                      {registerEmail && (
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                          {isEmailValid ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <span className="text-red-500 text-xs">✗</span>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Use seu email institucional @aluno.cps.sp.gov.br
                    </p>
                  </div>

                  {/* Birth Date — obrigatório no backend, não existia no design original */}
                  <div>
                    <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Nascimento
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Calendar className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="birthDate"
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Course */}
                  <div>
                    <label htmlFor="course" className="block text-sm font-medium text-gray-700 mb-2">
                      Curso
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <GraduationCap className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        id="course"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                        required
                      >
                        <option value="">Selecione seu curso</option>
                        <option value="Desenvolvimento de Sistemas">Desenvolvimento de Sistemas</option>
                        <option value="Administração">Administração</option>
                        <option value="Contabilidade">Contabilidade</option>
                        <option value="Logística">Logística</option>
                        <option value="Recursos Humanos">Recursos Humanos</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Enfermagem">Enfermagem</option>
                        <option value="Informática">Informática</option>
                        <option value="Mecânica">Mecânica</option>
                        <option value="Eletrônica">Eletrônica</option>
                      </select>
                    </div>
                  </div>

                  {/* Year and Period */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
                        Ano Escolar
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="year"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                          required
                        >
                          <option value="">Selecione</option>
                          <option value="1">1º</option>
                          <option value="2">2º</option>
                          <option value="3">3º</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
                        Período
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Clock className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="period"
                          value={period}
                          onChange={(e) => setPeriod(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                          required
                        >
                          <option value="">Selecione</option>
                          <option value="manha">Manhã</option>
                          <option value="tarde">Tarde</option>
                          <option value="noite">Noite</option>
                          <option value="integral">Integral</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Meals Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Refeições Consumidas <span className="text-orange-600">*</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { id: 'breakfast', label: 'Café da manhã', icon: Coffee },
                        { id: 'lunch', label: 'Almoço', icon: UtensilsCrossed },
                        { id: 'snack', label: 'Lanche', icon: Coffee }
                      ].map((meal) => (
                        <motion.button
                          key={meal.id}
                          type="button"
                          onClick={() => toggleMeal(meal.id)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`
                            p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3
                            ${meals.includes(meal.id)
                              ? 'border-orange-500 bg-orange-50 shadow-md'
                              : 'border-gray-300 bg-white hover:border-orange-300'
                            }
                          `}
                        >
                          <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                            ${meals.includes(meal.id) ? 'bg-orange-500' : 'bg-gray-100'}
                          `}>
                            <meal.icon
                              className={`w-5 h-5 ${meals.includes(meal.id) ? 'text-white' : 'text-gray-600'}`}
                            />
                          </div>
                          <span className={`text-sm font-medium ${meals.includes(meal.id) ? 'text-orange-700' : 'text-gray-700'}`}>
                            {meal.label}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Selecione pelo menos uma refeição
                    </p>
                  </div>

                  {/* Password */}
                  <div>
                    <label htmlFor="registerPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="registerPassword"
                        type={showRegisterPassword ? 'text' : 'password'}
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        placeholder="Digite sua senha"
                        className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showRegisterPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Confirmar Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirme sua senha"
                        className={`w-full pl-12 pr-12 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                          confirmPassword && passwordsMatch
                            ? 'border-green-500 focus:ring-green-500'
                            : confirmPassword
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-orange-500'
                        }`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {confirmPassword && !passwordsMatch && (
                      <p className="mt-2 text-xs text-red-600">
                        As senhas não coincidem
                      </p>
                    )}
                    {confirmPassword && passwordsMatch && (
                      <p className="mt-2 text-xs text-green-600 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        As senhas coincidem
                      </p>
                    )}
                  </div>

                  {/* Mensagem de erro do cadastro */}
                  {registerError && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{registerError}</p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    whileHover={{ scale: registerLoading ? 1 : 1.02 }}
                    whileTap={{ scale: registerLoading ? 1 : 0.98 }}
                    disabled={meals.length === 0 || !passwordsMatch || registerLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {registerLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {registerLoading ? 'Criando conta...' : 'Criar Conta'}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          ) : currentView === 'forgot-password' ? (
            <motion.div
              key="forgot-password"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden max-w-md mx-auto"
            >
              <div className="p-8 lg:p-12">
                {/* Logo */}
                <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                    <UtensilsCrossed className="w-10 h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-800">Cardápio Carandiru</h1>
                  <p className="text-sm text-gray-600 mt-1">Recuperar Senha</p>
                </div>

                {/* Back to Login */}
                <button
                  onClick={() => setCurrentView('login')}
                  className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors mb-6"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar para Login
                </button>

                {/* Description */}
                <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <p className="text-sm text-gray-700 text-center">
                    Digite seu email institucional e enviaremos um link de recuperação para redefinir sua senha.
                  </p>
                </div>

                {/* Recovery Form */}
                <form onSubmit={handleForgotPassword} className="space-y-6">
                  {/* Email Field */}
                  <div>
                    <label htmlFor="recoveryEmail" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Institucional
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="recoveryEmail"
                        type="email"
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        placeholder="seunome@aluno.cps.sp.gov.br"
                        className={`w-full pl-12 pr-12 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                          recoveryEmail && isRecoveryEmailValid
                            ? 'border-green-500 focus:ring-green-500'
                            : recoveryEmail
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-orange-500'
                        }`}
                        required
                      />
                      {recoveryEmail && (
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                          {isRecoveryEmailValid ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <span className="text-red-500 text-xs">✗</span>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Use seu email institucional @aluno.cps.sp.gov.br
                    </p>
                  </div>

                  {/* Mensagens de erro/sucesso da recuperação */}
                  {recoverySuccess && (
                    <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-green-700">{recoverySuccess}</p>
                    </div>
                  )}
                  {recoveryError && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{recoveryError}</p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    whileHover={{ scale: recoveryLoading ? 1 : 1.02 }}
                    whileTap={{ scale: recoveryLoading ? 1 : 0.98 }}
                    disabled={!isRecoveryEmailValid || recoveryLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {recoveryLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {recoveryLoading ? 'Enviando...' : 'Enviar Recuperação'}
                  </motion.button>
                </form>

                {/* Additional Info */}
                <div className="mt-6 text-center">
                  <p className="text-xs text-gray-500">
                    Você receberá um email com instruções para redefinir sua senha em alguns minutos.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
