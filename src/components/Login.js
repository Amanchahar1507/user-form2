// src/components/Login.js
import React, { useState } from 'react';
import API from '../api';
import { saveToken, saveUser, getUser } from '../utils/auth';
import { useNavigate, Link, Navigate } from 'react-router-dom';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  
  const already = getUser();
  if (already) {
    const role = already.role;
    if (role === 'SYSTEM_ADMIN') return <Navigate to="/admin" replace />;
    if (role === 'STORE_OWNER') return <Navigate to="/owner" replace />;
    return <Navigate to="/" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!email || !password) {
      setErr('Please fill email & password');
      return;
    }
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      if (!res?.data?.token) throw new Error('No token received');
      saveToken(res.data.token);
      saveUser(res.data.user);
      const role = res.data.user.role;
    
      console.log('Logged in as', role);
      if (role === 'SYSTEM_ADMIN') navigate('/admin');
      else if (role === 'STORE_OWNER') navigate('/owner');
      else navigate('/');
    } catch (error) {
      console.error('Login error', error);
      setErr(error.response?.data?.message || error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full card">
        <h1 className="text-2xl font-semibold text-slate-700 mb-1">Welcome back</h1>
        <p className="text-sm text-slate-500 mb-6">Sign in to continue to the Ratings app</p>

        {err && <div className="mb-4 text-sm text-red-600">{err}</div>}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-600">Email</span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="you@example.com"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Password</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Your password"
            />
          </label>

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-brand-500 hover:bg-brand-700 text-white font-medium shadow"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-600 flex items-center justify-between">
          <div>New here?</div>
          <Link to="/signup" className="text-brand-500 hover:underline">Create account</Link>
        </div>

        <div className="mt-6 text-xs text-slate-400">
          Demo: name must be 20-60 chars, password 8-16 chars with uppercase & special char.
        </div>
      </div>
    </div>
  );
}
