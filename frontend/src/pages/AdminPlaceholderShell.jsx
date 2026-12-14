import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { Button, Card, Container, Logo, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function AdminPlaceholderShell() {
  const { user, signout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSignout = async () => {
    await signout();
    toast.info('Admin session closed.');
    navigate('/admin/sign-in', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FF] flex flex-col">
      <header className="bg-[#172554] text-white">
        <Container className="h-16 flex items-center justify-between gap-4">
          <Logo dark />
          <div className="flex items-center gap-3">
            <Badge variant="yellow">Admin</Badge>
            <Button variant="secondary" size="sm" onClick={handleSignout}>
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </Container>
      </header>

      <main className="flex-1 py-12">
        <Container>
          <Card className="p-8 max-w-2xl">
            <div className="w-11 h-11 rounded-2xl bg-[#172554] text-[#FFD84D] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#172554]">
              Admin Route Protection Active
            </h1>
            <p className="text-sm text-[#64748B] mt-2">
              Signed in as <span className="font-semibold text-[#172554]">{user?.email}</span>.
              Admin dashboard pages are scheduled for a later stage.
            </p>
          </Card>
        </Container>
      </main>
    </div>
  );
}
