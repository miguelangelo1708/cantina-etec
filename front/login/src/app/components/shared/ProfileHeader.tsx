import { useState } from 'react';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileHeaderProps {
  userName: string;
  userRole: 'aluno' | 'refeitorio' | 'direcao' | 'superadmin';
  onLogout: () => void;
}

export function ProfileHeader({ userName, userRole, onLogout }: ProfileHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  const roleLabels = {
    aluno: 'Aluno',
    refeitorio: 'Refeitório',
    direcao: 'Direção',
    superadmin: 'Superadmin'
  };

  const greetings = {
    aluno: 'Olá',
    refeitorio: 'Bem-vindo',
    direcao: 'Bem-vindo',
    superadmin: 'Bem-vindo'
  };

  const gradientColors = {
    aluno: 'from-orange-500 to-orange-600',
    refeitorio: 'from-orange-500 to-orange-600',
    direcao: 'from-orange-700 to-orange-800',
    superadmin: 'from-red-600 to-red-700'
  };

  return (
    <div className={`sticky top-0 z-40 bg-gradient-to-r ${gradientColors[userRole]} text-white px-6 py-4 shadow-lg`}>
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">{greetings[userRole]}</p>
          <h1 className="text-xl font-bold">{userName}</h1>
          <p className="text-xs opacity-80">{roleLabels[userRole]}</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors px-4 py-2 rounded-2xl"
          >
            <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl overflow-hidden"
              >
                <button
                  onClick={onLogout}
                  className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
