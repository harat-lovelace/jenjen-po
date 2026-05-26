import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from './AuthContext';
import { Waves, Mail, Lock, AlertCircle, ChevronDown } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = login(email, password);
    if (success) {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find((u: any) => u.email === email);
      if (foundUser?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } else {
      setError('Incorrect email or password.');
    }
  };

  const fillDemo = (role: 'customer' | 'admin') => {
    if (role === 'customer') {
      setEmail('customer@demo.com');
      setPassword('password123');
    } else {
      setEmail('admin@demo.com');
      setPassword('admin123');
    }
    setShowDemo(false);
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="bg-primary text-primary-foreground p-2 rounded-xl">
            <Waves className="w-6 h-6" />
          </div>
          <span className="font-semibold text-lg text-foreground">Mr. Laba-Laba</span>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
          <h1 className="text-xl font-semibold text-foreground mb-1">Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-6">Sign in to continue</p>

          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
                  placeholder="you@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors mt-2"
            >
              Sign in
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-card text-xs text-muted-foreground">
                Don't have an account?
              </span>
            </div>
          </div>

          <Link
            to="/signup"
            className="block w-full text-center py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Create account
          </Link>
        </div>

        {/* Try demo — contextual help for first-time users */}
        <div className="mt-4">
          <button
            onClick={() => setShowDemo(!showDemo)}
            className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-2"
          >
            Want to try the demo?
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDemo ? 'rotate-180' : ''}`} />
          </button>
          {showDemo && (
            <div className="mt-2 bg-card border border-border rounded-xl p-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => fillDemo('customer')}
                className="text-xs py-2.5 px-3 bg-secondary text-primary rounded-lg hover:bg-blue-100 transition-colors font-medium text-left"
              >
                <p className="font-semibold">Customer</p>
                <p className="text-muted-foreground font-normal mt-0.5">customer@demo.com</p>
              </button>
              <button
                onClick={() => fillDemo('admin')}
                className="text-xs py-2.5 px-3 bg-secondary text-primary rounded-lg hover:bg-blue-100 transition-colors font-medium text-left"
              >
                <p className="font-semibold">Admin</p>
                <p className="text-muted-foreground font-normal mt-0.5">admin@demo.com</p>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
