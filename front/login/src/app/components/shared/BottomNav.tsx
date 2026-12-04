import { LucideIcon } from 'lucide-react';

interface NavItem {
  view: string;
  icon: LucideIcon;
  label: string;
}

interface BottomNavProps {
  items: NavItem[];
  activeView: string;
  onViewChange: (view: string) => void;
}

export function BottomNav({ items, activeView, onViewChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-50">
      <div className="max-w-4xl mx-auto flex justify-around items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.view;

          return (
            <button
              key={item.view}
              onClick={() => onViewChange(item.view)}
              className={`flex flex-col items-center gap-1 flex-1 py-2 px-2 rounded-2xl transition-all ${
                isActive
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Icon className={`${items.length > 4 ? 'w-5 h-5' : 'w-6 h-6'}`} />
              <span className={`${items.length > 4 ? 'text-[10px]' : 'text-xs'} font-medium leading-tight text-center`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
