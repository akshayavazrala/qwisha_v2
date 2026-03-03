import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') || 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back! 💫');
      } else {
        await register(form.name, form.email, form.password);
        toast.success('Welcome to Qwisha! 🎉');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-deco">
          <div className="deco-blob b1" />
          <div className="deco-blob b2" />
          <div className="auth-quote">
            <div className="auth-logo">
              <span className="logo-q">Q</span>wisha
            </div>
            <h2>"Because some feelings deserve more than just a text message."</h2>
            <p>Create beautiful surprise pages for the people who matter most.</p>
          </div>
          <div className="deco-emojis">
            {['🎉','💕','✨','🎈','🎊','💫'].map((e,i) => (
              <span key={i} className={`deco-emoji de-${i}`}>{e}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-box">
          <Link to="/" className="auth-back">← Back to Qwisha</Link>
          <h1>{mode === 'login' ? 'Welcome back' : 'Join Qwisha'}</h1>
          <p className="auth-sub">
            {mode === 'login' ? 'Sign in to create more magic ✨' : 'Start creating magical surprises 🎊'}
          </p>

          <div className="auth-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log In</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Sign Up</button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="What should we call you?"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="btn-primary auth-submit" disabled={loading}>
              {loading ? '...' : mode === 'login' ? '✨ Sign In' : '🎉 Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
