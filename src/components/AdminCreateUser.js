
import React, { useState } from "react";
import API from "../api";

export default function AdminCreateUser({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "", role: "NORMAL_USER" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  if (!open) return null;

  function reset() {
    setForm({ name: "", email: "", address: "", password: "", role: "NORMAL_USER" });
    setErr("");
  }

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (form.name.length < 20 || form.name.length > 60) {
      setErr("Name must be 20 to 60 characters");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setErr("Invalid email");
      return;
    }
    if (form.password.length < 8 || form.password.length > 16 || !/[A-Z]/.test(form.password) || !/[^A-Za-z0-9]/.test(form.password)) {
      setErr("Password rules: 8-16 chars, at least one uppercase and one special char");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/admin/create-user", form);
      reset();
      if (onCreated) onCreated(res.data);
    } catch (err) {
      console.error("create user err", err);
      setErr(err.response?.data?.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium">Create User</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">✕</button>
        </div>

        {err && <div className="mb-3 text-sm text-red-600">{err}</div>}

        <form onSubmit={submit} className="grid grid-cols-1 gap-3">
          <input placeholder="Full name (20-60 chars)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-md" />
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border rounded-md" />
          <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3 py-2 border rounded-md" />
          <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 border rounded-md" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2 border rounded-md">
            <option value="NORMAL_USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
            <option value="SYSTEM_ADMIN">System Admin</option>
          </select>

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-md bg-brand-500 text-white" disabled={loading}>
              {loading ? "Creating…" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
