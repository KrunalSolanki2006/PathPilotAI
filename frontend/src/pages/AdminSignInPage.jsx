import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Shield, AlertCircle } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button, Input, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function AdminSignInPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, adminSignin } = useAuth();
  const toast = useToast();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'admin' ? '/admin/overview' : '/app/overview', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Valid admin email required.';
    if (!form.password) next.password = 'Password is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setServerError('');
    try {
      await adminSignin({ email: form.email.trim(), password: form.password });
      toast.success('Authenticated as administrator.', 'Admin Access');
      navigate('/admin', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Administrator Sign In"
      subtitle="Restricted access for authorized PathPilot AI administrators."
    >
      <div className="mb-5">
        <Badge variant="navy">
          <Shield className="w-3.5 h-3.5 text-[#FFD84D]" />
          Admin Portal
        </Badge>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="admin-email"
          label="Admin Email"
          type="email"
          icon={Mail}
          placeholder="admin@pathpilot.ai"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          error={errors.email}
        />
        <Input
          id="admin-password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Enter admin password"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          error={errors.password}
        />
        <Button type="submit" variant="navy" size="lg" loading={submitting} className="w-full">
          Sign In as Admin
        </Button>
      </form>
    </AuthLayout>
  );
}
