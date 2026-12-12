import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film, Home, Upload, Users, Settings, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface LayoutProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, requireAuth = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const isHome = location.pathname === '/';
  const isReview = location.pathname.startsWith('/review/');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    if (requireAuth && !loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [requireAuth, isAuthenticated, loading, navigate]);

  const navItems = [
    { path: '/dashboard', label: '首页', icon: Home },
    { path: '/upload', label: '上传视频', icon: Upload },
    { path: '/collaborators', label: '协作者', icon: Users },
    { path: '/settings', label: '设置', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-3 group">
                <motion.div
                  whileHover={{ rotate: 10 }}
                  className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20"
                >
                  <Film size={24} className="text-white" />
                </motion.div>
                <span className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                  VideoReview
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path ||
                    (item.path === '/review' && isReview);
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.path}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(item.path)}
                      className={`
                        flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                        ${isActive
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }
                      `}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!isAuthPage && (
                <>
                  {isAuthenticated ? (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full">
                        <img
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`}
                          alt="avatar"
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-xs text-slate-400">{user?.email?.split('@')[0]}</span>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => signOut()}
                        className="flex items-center gap-2 px-3 py-1.5 text-slate-400 hover:text-white transition-colors"
                      >
                        <LogOut size={18} />
                      </motion.button>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/login')}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                    >
                      <LogIn size={18} />
                      <span className="text-sm font-medium">登录</span>
                    </motion.button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {isReview && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 py-2 bg-slate-800/50 border-t border-slate-800"
          >
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Link to="/" className="hover:text-white transition-colors">首页</Link>
              <span>/</span>
              <span className="text-white">视频审阅</span>
            </div>
          </motion.div>
        )}
      </nav>

      <main className={isReview ? "pt-[106px]" : "pt-[72px]"}>
        {children}
      </main>
    </div>
  );
};
