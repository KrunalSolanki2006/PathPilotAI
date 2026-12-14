import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Briefcase,
  TrendingUp,
  BarChart3,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
} from 'lucide-react';
import { Logo } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin/overview', icon: LayoutDashboard },
  { label: 'Student Management', to: '/admin/students', icon: Users },
  { label: 'CS Knowledge Base', to: '/admin/knowledge-base', icon: BookOpen },
  { label: 'Career Management', to: '/admin/careers', icon: Briefcase },
  { label: 'Industry Intelligence', to: '/admin/industry', icon: TrendingUp },
  { label: 'Content Management', to: '/admin/cms', icon: Layers },
  { label: 'Analytics & Feedback', to: '/admin/analytics', icon: BarChart3 },
];

const TITLES = {
  overview: 'Overview',
  students: 'Student Management',
  'knowledge-base': 'CS Knowledge Base',
  careers: 'Career Management',
  industry: 'Industry Intelligence',
  cms: 'Content Management (CMS)',
  questions: 'Question Bank & Assessments',
  resources: 'Learning Resources',
  roadmaps: 'Roadmap Management',
  interviews: 'Interview Management',
  analytics: 'Analytics & Feedback',
};

export function AdminLayout() {
  const { user, signout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSignout = async () => {
    await signout();
    toast.info('Signed out of Admin Console.');
    navigate('/admin/sign-in', { replace: true });
  };

  const sectionKey = location.pathname.split('/')[2] || 'overview';
  const sectionTitle = TITLES[sectionKey] || 'Admin Console';

  const initials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebar = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#172554] text-white">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {(!collapsed || isMobile) && (
          <Link to="/admin/overview" className="truncate">
            <Logo dark />
          </Link>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
            className="p-2 rounded-xl text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer mx-auto"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin sidebar"
            className="p-1.5 rounded-lg text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-[#FFD84D]/40 text-xs font-bold text-white shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFD84D] shrink-0" />
            <span>Admin Console</span>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin Navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const isCmsSubRoute =
            item.to === '/admin/cms' &&
            ['cms', 'questions', 'resources', 'roadmaps', 'interviews'].includes(sectionKey);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive || isCmsSubRoute
                    ? 'bg-[#2555E8] text-white shadow-sm'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FF] text-[#172033] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 sticky top-0 h-screen flex-col transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#172554]/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-64 h-full shadow-2xl"
            >
              {renderSidebar(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl text-[#172554] hover:bg-[#F6F8FF] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Admin Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/admin/overview"
                className="text-[#64748B] hover:text-[#2555E8] font-medium hidden sm:inline"
              >
                Admin
              </Link>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] hidden sm:inline shrink-0" />
              <span className="font-bold text-[#172554] truncate">{sectionTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Admin Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E2E8F0] hover:border-[#2555E8]/40 bg-white cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#172554] text-[#FFD84D] text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-[#172554] max-w-[140px] truncate">
                  {user?.name || 'Admin'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl py-2 z-40">
                  <div className="px-4 py-2 border-b border-[#E2E8F0]">
                    <p className="text-xs font-bold text-[#172554] truncate">{user?.name}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Smooth Page Transition Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
