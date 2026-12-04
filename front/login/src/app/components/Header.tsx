import { useState } from 'react';
import { UtensilsCrossed, History, User, LogOut, Settings, Calendar, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  userName: string;
  userAvatar?: string;
  onHistoryClick: () => void;
  onCalendarClick: () => void;
  onHomeClick: () => void;
  onProfileClick: () => void;
  onLogout: () => void;
}

export function Header({ userName, userAvatar, onHistoryClick, onCalendarClick, onHomeClick, onProfileClick, onLogout }: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">Cardápio Carandiru</h1>
              <p className="text-xs text-gray-600 hidden sm:block">Sistema de Refeitório Escolar</p>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Home Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onHomeClick}
              className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="hidden sm:inline">Cardápio</span>
            </motion.button>

            {/* Calendar Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onCalendarClick}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Calendar className="w-5 h-5" />
              <span className="hidden sm:inline">Calendário</span>
            </motion.button>

            {/* History Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onHistoryClick}
              className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors"
            >
              <History className="w-5 h-5" />
              <span className="hidden sm:inline">Histórico</span>
            </motion.button>

            {/* User Avatar with Dropdown */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 focus:outline-none"
              >
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-orange-500"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center border-2 border-orange-500">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
              </motion.button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {showProfileMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowProfileMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-20"
                    >
                      <div className="p-4 border-b border-gray-200">
                        <p className="font-semibold text-gray-800">{userName}</p>
                        <p className="text-xs text-gray-600 mt-1">Estudante</p>
                      </div>
                      <div className="py-2">
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            onProfileClick();
                          }}
                          className="w-full px-4 py-2 text-left text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors flex items-center gap-2"
                        >
                          <Settings className="w-4 h-4" />
                          Meu Perfil
                        </button>
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            onLogout();
                          }}
                          className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          Sair
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
