import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Logo, Button, Container } from '../ui';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Explore Careers', href: '#domains' },
  { label: 'Learning Hub', href: '#how-it-works' },
  { label: 'Interview Preparation', href: '#interview-coach' },
  { label: 'About', href: '#industry-intelligence' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchorClick = (e, href) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate(`/${href}`);
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs'
          : 'bg-[#F6F8FF]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <Container>
        <div className="h-18 flex items-center justify-between gap-4">
          <Link to="/" aria-label="PathPilot AI Home" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="text-sm font-medium text-[#475569] hover:text-[#2555E8] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={user?.role === 'admin' ? '/admin' : '/app'}>
                <Button variant="primary" size="sm">
                  <LayoutDashboard className="w-4 h-4" />
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/sign-in">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/sign-up">
                  <Button variant="primary" size="sm">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-xl text-[#172554] hover:bg-[#2555E8]/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white border-b border-[#E2E8F0] overflow-hidden"
          >
            <Container className="py-5 flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className="py-2 px-3 rounded-xl text-sm font-medium text-[#172033] hover:bg-[#F6F8FF] hover:text-[#2555E8]"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 mt-1 border-t border-[#E2E8F0] flex flex-col sm:flex-row gap-2.5">
                {isAuthenticated ? (
                  <Link to={user?.role === 'admin' ? '/admin' : '/app'} className="w-full">
                    <Button variant="primary" className="w-full">
                      Open Workspace
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/sign-in" className="w-full" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/sign-up" className="w-full" onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
