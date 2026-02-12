import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Utensils, 
  Camera, 
  MessageSquare, 
  User, 
  LogOut, 
  Moon, 
  Sun,
  Menu,
  X,
  ArrowLeft
} from 'lucide-react';
import { Logo } from '../constants';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Log Food', icon: Utensils, path: '/log' },
  { name: 'AI Vision', icon: Camera, path: '/vision' },
  { name: 'AI Assistant', icon: MessageSquare, path: '/chat' },
  { name: 'Profile', icon: User, path: '/profile' },
];

const NavLink: React.FC<{ item: any; isActive: boolean; onClick: () => void }> = ({ item, isActive, onClick }) => (
  <Link
    to={item.path}
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
      isActive 
        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-900/20 scale-[1.02]' 
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:translate-x-1'
    }`}
  >
    <item.icon size={20} className={isActive ? 'animate-pulse' : 'group-hover:text-emerald-500'} />
    <span className="font-semibold">{item.name}</span>
  </Link>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getPageTitle = () => {
    const current = navItems.find(item => item.path === location.pathname);
    return current ? current.name : 'NutriAI';
  };

  const showBackButton = location.pathname !== '/dashboard';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col md:flex-row transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 h-screen sticky top-0 bg-white dark:bg-slate-800/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700 p-8 z-20">
        <div className="mb-12"><Logo /></div>
        <nav className="flex-1 space-y-3">
          {navItems.map((item) => (
            <NavLink key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => {}} />
          ))}
        </nav>
        <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-700 space-y-3">
          <button 
            onClick={() => setIsDark(!isDark)} 
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all font-semibold"
          >
            {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-500" />}
            <span>{isDark ? 'Light' : 'Dark'} Mode</span>
          </button>
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all font-semibold"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between p-5 bg-white dark:bg-slate-800/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <button onClick={() => navigate(-1)} className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
              <ArrowLeft size={22} />
            </button>
          )}
          <Logo />
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600 dark:text-slate-400">
          <Menu size={26} />
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-white dark:bg-slate-800 p-8 shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-12">
              <Logo />
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 dark:text-slate-500">
                <X size={28} />
              </button>
            </div>
            <nav className="space-y-4">
              {navItems.map((item) => (
                <NavLink key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => setIsMobileMenuOpen(false)} />
              ))}
            </nav>
            <div className="absolute bottom-10 left-8 right-8 space-y-4 pt-8 border-t border-slate-100 dark:border-slate-700">
               <button 
                onClick={() => setIsDark(!isDark)} 
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 transition-all font-semibold"
              >
                {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-500" />}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
              <button 
                onClick={handleLogout} 
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-500 bg-rose-50 dark:bg-rose-900/20 transition-all font-semibold"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="hidden md:flex items-center justify-between px-12 py-8 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm border-b border-slate-100 dark:border-slate-800/50">
          <div className="flex items-center gap-6">
            {showBackButton && (
              <button onClick={() => navigate(-1)} className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 hover:scale-110 transition-all">
                <ArrowLeft size={20} />
              </button>
            )}
            <h1 className="text-3xl font-black dark:text-white uppercase tracking-tight">{getPageTitle()}</h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
               <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Session: {new Date().toLocaleDateString()}</span>
             </div>
          </div>
        </div>
        
        <main className="flex-1 p-5 md:px-12 md:py-10 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;