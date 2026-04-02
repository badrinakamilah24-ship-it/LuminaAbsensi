import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { 
  LayoutDashboard, 
  UserCheck, 
  Users, 
  History, 
  Database, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  UserCog
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AppLayout: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRekapOpen, setIsRekapOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const isAdmin = profile?.role === 'admin';

  const navItems = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Absensi Guru', path: '/app/absensi-guru', icon: UserCheck },
    { name: 'Absensi Siswa', path: '/app/absensi-siswa', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <aside className={cn(
        "bg-[#1a2e05] border-r border-emerald-900/30 transition-all duration-300 flex flex-col",
        isSidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-emerald-900/20">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <span className="font-bold text-black">L</span>
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight text-emerald-400">Lumina</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20" 
                  : "hover:bg-emerald-900/20 text-emerald-100/70 hover:text-emerald-400"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span className="font-medium">{item.name}</span>}
            </NavLink>
          ))}

          {/* Rekap Submenu */}
          <div className="space-y-1">
            <button
              onClick={() => setIsRekapOpen(!isRekapOpen)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-emerald-100/70 hover:text-emerald-400 hover:bg-emerald-900/20",
                isRekapOpen && "text-emerald-400"
              )}
            >
              <History className="w-5 h-5 shrink-0" />
              {isSidebarOpen && (
                <>
                  <span className="font-medium flex-1 text-left">Rekap Absensi</span>
                  <ChevronDown className={cn("w-4 h-4 transition-transform", isRekapOpen && "rotate-180")} />
                </>
              )}
            </button>
            
            {isRekapOpen && isSidebarOpen && (
              <div className="ml-9 space-y-1">
                {isAdmin && (
                  <NavLink
                    to="/app/rekap/guru"
                    className={({ isActive }) => cn(
                      "block p-2 rounded-lg text-sm transition-colors",
                      isActive ? "text-emerald-400 font-semibold" : "text-emerald-100/50 hover:text-emerald-400"
                    )}
                  >
                    Absensi Guru
                  </NavLink>
                )}
                <NavLink
                  to="/app/rekap/siswa"
                  className={({ isActive }) => cn(
                    "block p-2 rounded-lg text-sm transition-colors",
                    isActive ? "text-emerald-400 font-semibold" : "text-emerald-100/50 hover:text-emerald-400"
                  )}
                >
                  Absensi Siswa
                </NavLink>
              </div>
            )}
          </div>

          {isAdmin && (
            <>
              <div className="pt-4 pb-2 px-3">
                {isSidebarOpen && <span className="text-[10px] uppercase tracking-widest text-emerald-100/30 font-bold">Admin Panel</span>}
              </div>
              <NavLink
                to="/app/data-siswa"
                className={({ isActive }) => cn(
                  "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20" 
                    : "hover:bg-emerald-900/20 text-emerald-100/70 hover:text-emerald-400"
                )}
              >
                <Database className="w-5 h-5 shrink-0" />
                {isSidebarOpen && <span className="font-medium">Data Siswa</span>}
              </NavLink>
              <NavLink
                to="/app/users"
                className={({ isActive }) => cn(
                  "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20" 
                    : "hover:bg-emerald-900/20 text-emerald-100/70 hover:text-emerald-400"
                )}
              >
                <UserCog className="w-5 h-5 shrink-0" />
                {isSidebarOpen && <span className="font-medium">Kelola User</span>}
              </NavLink>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-emerald-900/20">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-emerald-900/20 text-emerald-100/50"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="h-16 border-b border-emerald-900/20 bg-black/50 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-medium text-emerald-100/50">Selamat Datang,</h2>
            <span className="font-bold text-emerald-400">{profile?.full_name || user?.email}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] uppercase font-bold border border-emerald-500/20">
              {profile?.role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 text-sm font-bold border border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-black via-black to-[#064e3b]/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
