import { useNavigate } from 'react-router-dom';
import { LogOut, Compass, BookOpen, Mic, UserCheck } from 'lucide-react';
import { Button, Card, Container, Logo, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function StudentWorkspaceShell() {
  const { user, signout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSignout = async () => {
    await signout();
    toast.info('You have been signed out.');
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FF] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0]">
        <Container className="h-16 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Badge variant="blue">{user?.role || 'student'}</Badge>
            <span className="hidden sm:inline text-sm font-semibold text-[#172554]">
              {user?.name}
            </span>
            <Button variant="secondary" size="sm" onClick={handleSignout}>
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </Container>
      </header>

      <main className="flex-1 py-10">
        <Container className="space-y-6">
          <Card className="p-6 sm:p-8 bg-white">
            <Badge variant="yellow" className="mb-3">
              Authenticated Student Workspace
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
              Welcome, {user?.name}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] mt-2 max-w-2xl">
              Your account ({user?.email}) is active and verified via HTTP-only JWT session.
              Student dashboard modules (Profile &amp; Career Discovery, Personalized Roadmap,
              Learning Hub, and AI Mock Interviews) will be connected here next.
            </p>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: UserCheck, title: 'Student Profile', desc: 'Configure degree, semester & skills' },
              { icon: Compass, title: 'Career Explorer', desc: 'Match interests to CS roles' },
              { icon: BookOpen, title: 'Learning Hub', desc: 'Follow structured CS topics' },
              { icon: Mic, title: 'AI Interview Coach', desc: 'Voice & technical mock prep' },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.title} className="p-5">
                  <div className="w-10 h-10 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-[#172554]">{mod.title}</h2>
                  <p className="text-xs text-[#64748B] mt-1">{mod.desc}</p>
                </Card>
              );
            })}
          </div>
        </Container>
      </main>
    </div>
  );
}
