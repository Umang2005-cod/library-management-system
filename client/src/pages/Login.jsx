import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { BookOpen } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [demoRole, setDemoRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password, demoRole });
      const { token, user } = response.data.data;
      login(token, user);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center bg-slate-900 bg-cover bg-center py-12 px-4 sm:px-6 lg:px-8"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=2200&q=85')" }}
    >
      <div className="absolute inset-0 bg-slate-950/60" />
      <div className="page-enter relative max-w-md w-full rounded-2xl border border-white/35 bg-white/20 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl ring-1 ring-white/15 space-y-8">
        <div className="text-center stagger-item">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full border border-white/40 bg-white/25 mb-4 transition-transform duration-300 hover:rotate-6 hover:scale-105">
            <BookOpen className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-white drop-shadow-sm">
            Library Management
          </h2>
          <p className="mt-2 text-sm text-white/80">
            Sign in to your account
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {import.meta.env.DEV && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-white/90">Demo login as</p>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-white/30 p-1" role="group" aria-label="Demo login role">
                  {['student', 'librarian'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      aria-pressed={demoRole === role}
                      disabled={loading}
                      onClick={() => setDemoRole(role)}
                      className={`rounded-md px-3 py-2 text-sm font-semibold capitalize transition-colors ${demoRole === role ? 'bg-white text-slate-900' : 'text-white/80 hover:bg-white/15'}`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <Input
              id="email"
              type="text"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              placeholder="you@example.com"
              labelClassName="text-white/90"
              inputClassName="border-white/40 bg-white/15 text-white placeholder-white/60 focus:border-white focus:ring-white/50"
            />
            <Input
              id="password"
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="••••••••"
              labelClassName="text-white/90"
              inputClassName="border-white/40 bg-white/15 text-white placeholder-white/60 focus:border-white focus:ring-white/50"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            loading={loading}
          >
            Sign In
          </Button>
        </form>
        
        <div className="text-center mt-4">
          <p className="text-sm text-white/80">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:text-white/80">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
