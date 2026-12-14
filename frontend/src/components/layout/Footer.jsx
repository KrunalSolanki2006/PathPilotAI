import { Link } from 'react-router-dom';
import { Container, Logo } from '../ui';

const FOOTER_LINKS = [
  {
    title: 'Platform',
    links: [
      { label: 'About', href: '#industry-intelligence' },
      { label: 'Learning Hub', href: '#how-it-works' },
      { label: 'Careers', href: '#domains' },
      { label: 'Interview Preparation', href: '#interview-coach' },
    ],
  },
  {
    title: 'Legal & Support',
    links: [
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms and Conditions', to: '/terms' },
      { label: 'Contact', href: 'mailto:support@pathpilot.ai' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#172554] text-white pt-16 pb-10">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <Logo dark />
            <p className="text-sm text-blue-100/80 max-w-sm leading-relaxed">
              AI-powered Computer Science education, career intelligence, and technical interview
              preparation built for CS and Computer Engineering undergraduates.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-8">
            {FOOTER_LINKS.map((group) => (
              <div key={group.title}>
                <h4 className="text-sm font-bold text-[#FFD84D] uppercase tracking-wider mb-4">
                  {group.title}
                </h4>
                <ul className="space-y-2.5">
                  {group.links.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <Link
                          to={item.to}
                          className="text-sm text-blue-100/80 hover:text-white transition-colors"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="text-sm text-blue-100/80 hover:text-white transition-colors"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200/70">
          <p>&copy; {new Date().getFullYear()} PathPilot AI. Built for CS & CE students.</p>
          <div className="flex items-center gap-6">
            <Link to="/sign-in" className="hover:text-white transition-colors">
              Student Sign In
            </Link>
            <Link to="/sign-up" className="hover:text-white transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
