
import React, { useEffect, useState } from "react";
import API from "../api";

export default function AdminCreateStore({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    async function fetchOwners() {
      try {
        setLoadingOwners(true);
        const res = await API.get("/admin/users?q=");
        if (!mounted) return;
        const list = (res.data || []).filter(u => u.role === "STORE_OWNER");
        setOwners(list);
      } catch (e) {
        console.error("load owners", e);
        setOwners([]);
      } finally {
        setLoadingOwners(false);
      }
    }
    fetchOwners();
    return () => { mounted = false; };
  }, [open]);

  if (!open) return null;

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!form.name) {
      setErr("Store name required");
      return;
    }
    if (!form.ownerId) {
      setErr("Please select a store owner");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        name: form.name,
        email: form.email || null,
        address: form.address || null,
        ownerId: Number(form.ownerId)
      };
      const res = await API.post("/admin/create-store", payload);
      if (onCreated) onCreated(res.data);
      setForm({ name: "", email: "", address: "", ownerId: "" });
      setErr("");
    } catch (error) {
      console.error("create store err", error);
      setErr(error.response?.data?.message || "Failed to create store");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium">Create Store</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">✕</button>
        </div>

        {err && <div className="mb-3 text-sm text-red-600">{err}</div>}

        <form onSubmit={submit} className="grid grid-cols-1 gap-3">
          <input
            placeholder="Store name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border rounded-md"
            required
          />
          <input
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 border rounded-md"
          />
          <input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="px-3 py-2 border rounded-md"
          />

          <div>
            <label className="block text-sm text-slate-600 mb-1">Store Owner</label>
            <select
              value={form.ownerId}
              onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
              required
            >
              <option value="">-- Select owner (required) --</option>
              {loadingOwners ? (
                <option value="">Loading owners…</option>
              ) : owners.length === 0 ? (
                <option value="">No store owners available</option>
              ) : (
                owners.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.name} — {o.email}
                  </option>
                ))
              )}
            </select>
          </div>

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
