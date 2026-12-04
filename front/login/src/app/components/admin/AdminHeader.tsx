import { User } from 'lucide-react';

interface AdminHeaderProps {
  userName: string;
  userRole: 'direcao' | 'superadmin';
}

export function AdminHeader({ userName, userRole }: AdminHeaderProps) {
  const roleLabels = {
    direcao: 'Direção',
    superadmin: 'Superadmin'
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 fixed top-0 right-0 left-64 z-10">
      <div className="h-full px-8 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Sistema Administrativo</h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-medium text-gray-700 block text-sm">{userName}</span>
              <span className="text-xs text-gray-500">{roleLabels[userRole]}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
