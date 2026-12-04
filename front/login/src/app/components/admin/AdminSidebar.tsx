import { motion } from 'motion/react';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  LogOut,
  UtensilsCrossed,
  UserCog,
  Shield,
  Calendar,
  ChefHat
} from 'lucide-react';

interface AdminSidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userRole: 'direcao' | 'superadmin';
}

export function AdminSidebar({ activeView, onViewChange, onLogout, userRole }: AdminSidebarProps) {
  const direcaoMenuItems = [
    { id: 'dashboard', name: 'Painel Geral', icon: LayoutDashboard },
    { id: 'moderation', name: 'Moderação', icon: MessageSquare },
  ];

  const superadminMenuItems = [
    { id: 'dashboard', name: 'Painel Geral', icon: LayoutDashboard },
    { id: 'moderation', name: 'Moderação', icon: MessageSquare },
    { id: 'menus', name: 'Cardápios', icon: Calendar },
    { id: 'dishes', name: 'Catálogo de Pratos', icon: ChefHat },
    { id: 'users', name: 'Gerenciar Pessoas', icon: Users },
  ];

  const menuItems = userRole === 'direcao' ? direcaoMenuItems : superadminMenuItems;

  const roleConfig = {
    direcao: {
      icon: UserCog,
      label: 'Direção',
      color: 'from-orange-700 to-orange-800'
    },
    superadmin: {
      icon: Shield,
      label: 'Superadmin',
      color: 'from-red-600 to-red-700'
    }
  };

  const RoleIcon = roleConfig[userRole].icon;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 z-20">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">Cardápio</h1>
              <p className="text-xs text-gray-600">Carandiru</p>
            </div>
          </div>
        </div>

        {/* Role Badge */}
        <div className="px-6 py-4">
          <div className={`bg-gradient-to-r ${roleConfig[userRole].color} text-white px-4 py-3 rounded-xl flex items-center gap-3`}>
            <RoleIcon className="w-5 h-5" />
            <span className="font-semibold text-sm">{roleConfig[userRole].label}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2">
          {menuItems.map((item) => (
            <motion.button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              whileHover={{ x: 4 }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-all
                ${activeView === item.id
                  ? 'bg-orange-50 text-orange-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.name}</span>
            </motion.button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <motion.button
            onClick={onLogout}
            whileHover={{ x: 4 }}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sair</span>
          </motion.button>
        </div>
      </div>
    </aside>
  );
}
