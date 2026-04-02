import React from 'react';
import { Home, BarChart2, Settings, Camera, Search, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem = ({ icon: Icon, label, active, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
      active ? "text-teal-600" : "text-gray-500 hover:text-gray-700"
    )}
  >
    <Icon size={24} />
    <span className="text-xs font-medium">{label}</span>
  </button>
);

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'analytics' | 'settings' | 'scanner' | 'chat';
  onTabChange: (tab: 'home' | 'analytics' | 'settings' | 'scanner' | 'chat') => void;
}

export const Layout = ({ children, activeTab, onTabChange }: LayoutProps) => {
  return (
    <div className="flex flex-col h-screen bg-[#0D1117] text-white overflow-hidden">
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#1F2937] border-t border-gray-800 flex items-center justify-around px-2 z-50">
        <NavItem
          icon={Home}
          label="Home"
          active={activeTab === 'home'}
          onClick={() => onTabChange('home')}
        />
        <NavItem
          icon={BarChart2}
          label="Stats"
          active={activeTab === 'analytics'}
          onClick={() => onTabChange('analytics')}
        />
        <div className="relative -top-6">
          <button
            onClick={() => onTabChange('scanner')}
            className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg text-black hover:bg-gray-100 transition-transform active:scale-95"
          >
            <Camera size={28} />
          </button>
        </div>
        <NavItem
          icon={MessageSquare}
          label="Ask AI"
          active={activeTab === 'chat'}
          onClick={() => onTabChange('chat')}
        />
        <NavItem
          icon={Settings}
          label="Settings"
          active={activeTab === 'settings'}
          onClick={() => onTabChange('settings')}
        />
      </nav>
    </div>
  );
};
