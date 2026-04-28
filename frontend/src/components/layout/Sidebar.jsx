import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderPlus, Settings, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/projects', icon: LayoutDashboard },
  { name: 'Create Project', href: '/create', icon: FolderPlus },
];

export default function Sidebar() {
  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-surface text-slate-800">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border">
        <h1 className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-black">N</span>
          </div>
          n8n Flow
        </h1>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
        <nav className="flex-1 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-blue-50 text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-5 w-5 shrink-0 transition-colors',
                        isActive ? 'text-blue-700' : 'text-slate-400 group-hover:text-slate-600'
                      )}
                    />
                    {item.name}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2 pt-6">
           <a href="#" className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200">
              <Settings className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-slate-600" />
              Settings
           </a>
           <a href="#" className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200">
              <HelpCircle className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-slate-600" />
              Support
           </a>
        </div>
      </div>
    </div>
  );
}
