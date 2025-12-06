
import React, { useState } from 'react';
import API from '../api';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { getUser } from '../utils/auth';

export default function Signup(){
  const [form, setForm] = useState({ name:'', email:'', address:'', password:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const already = getUser();
  if (already) return <Navigate to="/" replace />;

  const validate = () => {
    if (form.name.length < 20 || form.name.length > 60) return 'Name must be 20–60 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) return 'Invalid email';
    if (form.address.length > 400) return 'Address too long (max 400)';
    if (form.password.length < 8 || form.password.length > 16) return 'Password must be 8–16 characters';
    if (!/[A-Z]/.test(form.password)) return 'Password must include at least one uppercase letter';
    if (!/[^A-Za-z0-9]/.test(form.password)) return 'Password must include at least one special character';
    return null;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const v = validate();
    if (v) { setError(v); return; }
    setLoading(true);
    try {
      await API.post('/auth/signup', form);
      alert('Account created — please log in.');
      navigate('/login');
    } catch (err) {
      console.error('Signup error', err);
      setError(err.response?.data?.message || err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full card">
        <h1 className="text-2xl font-semibold text-slate-700 mb-1">Create account</h1>
        <p className="text-sm text-slate-500 mb-6">Sign up to submit ratings and manage your profile.</p>

        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-600">Full Name</span>
            <input
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              placeholder="Your full name (20-60 chars)"
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Email</span>
            <input
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              placeholder="you@example.com"
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Address</span>
            <textarea
              value={form.address}
              onChange={e => setForm({...form, address: e.target.value})}
              placeholder="Your address (max 400 characters)"
              rows={3}
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Password</span>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              placeholder="8-16 chars, 1 uppercase, 1 special char"
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </label>

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-brand-500 hover:bg-brand-700 text-white font-medium shadow"
            disabled={loading}
          >
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-600 flex items-center justify-between">
          <div>Already have an account?</div>
          <Link to="/login" className="text-brand-500 hover:underline">Sign in</Link>
        </div>

        <div className="mt-6 text-xs text-slate-400">
          Password must include uppercase & a special character.
        </div>
      </div>
    </div>
  );
}
