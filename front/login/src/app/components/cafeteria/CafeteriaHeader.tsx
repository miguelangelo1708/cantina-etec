import { User } from 'lucide-react';

interface CafeteriaHeaderProps {
  userName: string;
}

export function CafeteriaHeader({ userName }: CafeteriaHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 h-16 fixed top-0 right-0 left-64 z-10">
      <div className="h-full px-8 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Sistema do Refeitório</h2>
        </div>

        <div className="flex items-center gap-3">
          
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <span className="font-medium text-gray-700">{userName}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
