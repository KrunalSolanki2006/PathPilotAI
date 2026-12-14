import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  BookOpen,
  Compass,
  BarChart3,
  Map,
  Mic,
  TrendingUp,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
  UserCircle,
  MessageSquarePlus,
} from 'lucide-react';
import { Logo, Button, Dropdown, Input, Modal } from '../ui';
import { MentorDrawer } from '../mentor/MentorDrawer';
import { studentService } from '../../services/studentService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const SIDEBAR_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
      { label: 'My Profile', to: '/app/profile', icon: User },
    ],
  },
  {
    title: 'Learning & Career',
    items: [
      { label: 'CS Learning Hub', to: '/app/learning', icon: BookOpen },
      { label: 'Career Explorer', to: '/app/careers', icon: Compass },
      { label: 'Skill Gap Analysis', to: '/app/skills', icon: BarChart3 },
      { label: 'My Learning Roadmap', to: '/app/roadmap', icon: Map },
    ],
  },
  {
    title: 'Preparation',
    items: [
      { label: 'Interview Preparation', to: '/app/interview-prep', icon: Mic },
      { label: 'My Progress', to: '/app/progress', icon: TrendingUp },
    ],
  },
];

const ROUTE_TITLES = {
  overview: 'Overview',
  profile: 'My Profile',
  learning: 'CS Learning Hub',
  careers: 'Career Explorer',
  skills: 'Skill Gap Analysis',
  roadmap: 'My Learning Roadmap',
  'interview-prep': 'Interview Preparation',
  progress: 'My Progress',
};

export function StudentLayout() {
  const { user, signout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbForm, setFbForm] = useState({
    category: 'general',
    subject: '',
    message: '',
    rating: 5,
  });
  const [sendingFb, setSendingFb] = useState(false);

  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSignout = async () => {
    await signout();
    toast.info('You have been signed out.');
    navigate('/', { replace: true });
  };

  const segments = location.pathname.split('/').filter(Boolean); // ['app', 'overview', ...]
  const currentSectionKey = segments[1] || 'overview';
  const currentSectionLabel = ROUTE_TITLES[currentSectionKey] || 'Workspace';

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-white">
        {/* Sidebar Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-slate-200/80 shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!isCollapsed && (
            <Link to="/app/overview" className="truncate flex items-center">
              <Logo />
            </Link>
          )}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-2 rounded-lg text-slate-400 hover:text-[#172554] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-[18px] h-[18px]" />
              ) : (
                <PanelLeftClose className="w-[18px] h-[18px]" />
              )}
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-slate-400 hover:text-[#172554] hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
          aria-label="Student Workspace"
        >
          {SIDEBAR_GROUPS.map((group, groupIdx) => (
            <div key={group.title}>
              {!isCollapsed ? (
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 select-none">
                  {group.title}
                </p>
              ) : (
                groupIdx > 0 && <div className="my-2 mx-2 border-t border-slate-100" />
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl text-[13.5px] transition-all duration-150 ${
                          isCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
                        } ${
                          isActive
                            ? 'bg-[#2555E8]/8 text-[#2555E8] font-semibold'
                            : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-[#172554]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !isCollapsed && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#2555E8]" />
                          )}
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#2555E8]'
                                : 'text-slate-400 group-hover:text-[#172554]'
                            }`}
                          />
                          {!isCollapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8FF] text-[#172033] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200/80 shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#172554]/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#172554] hover:bg-[#F6F8FF] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/app/overview"
                className="text-[#64748B] hover:text-[#2555E8] font-medium hidden sm:inline"
              >
                Workspace
              </Link>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] hidden sm:inline shrink-0" />
              <span className="font-bold text-[#172554] truncate">{currentSectionLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Profile Dropdown */}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E2E8F0] hover:border-[#2555E8]/40 bg-white transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#2555E8] text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden sm:inline text-sm font-semibold text-[#172554] max-w-[130px] truncate">
                  {user?.name}
                </span>
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl py-2 z-40">
                  <div className="px-4 py-2 border-b border-[#E2E8F0]">
                    <p className="text-sm font-bold text-[#172554] truncate">{user?.name}</p>
                    <p className="text-xs text-[#64748B] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/app/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#172033] hover:bg-[#F6F8FF]"
                  >
                    <UserCircle className="w-4 h-4 text-[#2555E8]" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setFeedbackOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#172033] hover:bg-[#F6F8FF] cursor-pointer text-left"
                  >
                    <MessageSquarePlus className="w-4 h-4 text-[#2555E8]" />
                    Send Feedback
                  </button>
                  <button
                    type="button"
                    onClick={handleSignout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Floating AI Mentor Widget */}
      <MentorDrawer
        open={mentorModalOpen}
        onOpen={() => setMentorModalOpen(true)}
        onClose={() => setMentorModalOpen(false)}
      />

      {/* Student Feedback Modal */}
      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Send Platform Feedback"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!fbForm.subject.trim() || !fbForm.message.trim()) {
              toast.error('Please enter both a subject and message.');
              return;
            }
            setSendingFb(true);
            try {
              const res = await studentService.submitFeedback(fbForm);
              toast.success(res.message);
              setFeedbackOpen(false);
              setFbForm({ category: 'general', subject: '', message: '', rating: 5 });
            } catch (err) {
              toast.error(err.message || 'Could not submit feedback.');
            } finally {
              setSendingFb(false);
            }
          }}
          className="space-y-3"
        >
          <Dropdown
            label="Category"
            options={[
              { label: 'Learning Content', value: 'learning_content' },
              { label: 'AI Mentor', value: 'ai_mentor' },
              { label: 'Career Recommendations', value: 'career_recommendations' },
              { label: 'Interview Prep', value: 'interview_prep' },
              { label: 'General Experience', value: 'general' },
            ]}
            value={fbForm.category}
            onChange={(v) => setFbForm((p) => ({ ...p, category: v }))}
          />
          <Input
            label="Subject"
            placeholder="Brief summary"
            value={fbForm.subject}
            onChange={(e) => setFbForm((p) => ({ ...p, subject: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-semibold text-[#172554] mb-1.5">
              Message
            </label>
            <textarea
              rows={3}
              placeholder="Share your feedback or suggestion..."
              value={fbForm.message}
              onChange={(e) => setFbForm((p) => ({ ...p, message: e.target.value }))}
              className="w-full rounded-xl border border-[#CBD5E1] p-3 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 focus:border-[#2555E8]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setFeedbackOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={sendingFb}>
              Submit Feedback
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
