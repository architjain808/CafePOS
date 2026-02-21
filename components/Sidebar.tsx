import React from 'react';
import { LayoutGrid, ClipboardList, BarChart3, UtensilsCrossed, Settings } from 'lucide-react';
import { ViewState } from '../types';
import { THEME } from '../constants';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'POS', icon: LayoutGrid, label: 'Order' },
    { id: 'KITCHEN', icon: ClipboardList, label: 'Kitchen' },
    { id: 'STATS', icon: BarChart3, label: 'Reports' },
    { id: 'MENU_ADMIN', icon: Settings, label: 'Menu' },
  ];

  return (
    <div className="h-screen w-20 flex flex-col items-center py-6 shadow-xl z-20 sticky top-0 shrink-0" style={{ backgroundColor: THEME.dark }}>
      <div className="mb-8 p-2 rounded-full bg-white">
        <UtensilsCrossed size={28} color={THEME.primary} />
      </div>
      
      <div className="flex flex-col gap-4 w-full px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as ViewState)}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 group relative ${
              currentView === item.id 
                ? 'bg-red-600 text-white shadow-lg' 
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <item.icon size={22} strokeWidth={currentView === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};