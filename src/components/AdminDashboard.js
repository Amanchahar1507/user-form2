
import React, { useEffect, useState } from "react";
import API from "../api";
import SortableTable from "./SortableTable";
import AdminCreateUser from "./AdminCreateUser";
import AdminCreateStore from "./AdminCreateStore";
import { logout, getUser } from "../utils/auth";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [qUsers, setQUsers] = useState("");
  const [qStores, setQStores] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingStores, setLoadingStores] = useState(false);

  const [showUserModal, setShowUserModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);

  const nav = useNavigate();
  const user = getUser();

  useEffect(() => {
    async function loadAll() {
      try {
        const res = await API.get("/admin/dashboard");
        setStats(res.data);
      } catch (e) {
        console.error("load stats error", e);
      }

      try {
        setLoadingUsers(true);
        const u = await API.get("/admin/users?q=");
        setUsers(u.data);
      } catch (e) {
        console.error("load users error", e);
      } finally {
        setLoadingUsers(false);
      }

      try {
        setLoadingStores(true);
        const s = await API.get("/admin/stores?q=");
        setStores(s.data);
      } catch (e) {
        console.error("load stores error", e);
      } finally {
        setLoadingStores(false);
      }
    }

    loadAll();
  }, []);

  
  async function loadUsers() {
    try {
      setLoadingUsers(true);
      const res = await API.get(`/admin/users?q=${encodeURIComponent(qUsers)}`);
      setUsers(res.data);
    } catch (err) {
      console.error("search users err", err);
    } finally {
      setLoadingUsers(false);
    }
  }

  async function loadStores() {
    try {
      setLoadingStores(true);
      const res = await API.get(`/admin/stores?q=${encodeURIComponent(qStores)}`);
      setStores(res.data);
    } catch (err) {
      console.error("search stores err", err);
    } finally {
      setLoadingStores(false);
    }
  }

  function handleLogout() {
    logout();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    nav("/login");
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-sm text-slate-500">
              Welcome {user?.name ?? "Admin"} — manage users, stores & ratings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm hover:bg-slate-50"
              onClick={() => setShowUserModal(true)}
            >
              + Create user
            </button>

            <button
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm hover:bg-slate-50"
              onClick={() => setShowStoreModal(true)}
            >
              + Create store
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <div className="text-sm text-slate-500">Total users</div>
            <div className="text-2xl font-semibold text-slate-800">{stats.totalUsers}</div>
          </div>
          <div className="card">
            <div className="text-sm text-slate-500">Total stores</div>
            <div className="text-2xl font-semibold text-slate-800">{stats.totalStores}</div>
          </div>
          <div className="card">
            <div className="text-sm text-slate-500">Total ratings</div>
            <div className="text-2xl font-semibold text-slate-800">{stats.totalRatings}</div>
          </div>
        </section>

        {/* Main content grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Users column */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-slate-700">Users</h2>
              <div className="flex items-center gap-2">
                <input
                  value={qUsers}
                  onChange={(e) => setQUsers(e.target.value)}
                  placeholder="Filter by name/email/address/role"
                  className="px-3 py-1 border border-slate-200 rounded-md text-sm w-60"
                />
                <button
                  onClick={loadUsers}
                  className="px-3 py-1 bg-brand-500 text-white rounded-md text-sm"
                >
                  Search
                </button>
              </div>
            </div>

            {loadingUsers ? (
              <div className="text-sm text-slate-500">Loading users…</div>
            ) : (
              <div className="overflow-x-auto">
                <SortableTable
                  data={users}
                  columns={[
                    { label: "Name", key: "name" },
                    { label: "Email", key: "email" },
                    { label: "Address", key: "address" },
                    { label: "Role", key: "role" },
                  ]}
                />
              </div>
            )}
          </div>

          {/* Stores column */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-slate-700">Stores</h2>
              <div className="flex items-center gap-2">
                <input
                  value={qStores}
                  onChange={(e) => setQStores(e.target.value)}
                  placeholder="Filter by name/address"
                  className="px-3 py-1 border border-slate-200 rounded-md text-sm w-60"
                />
                <button
                  onClick={loadStores}
                  className="px-3 py-1 bg-brand-500 text-white rounded-md text-sm"
                >
                  Search
                </button>
              </div>
            </div>

            {loadingStores ? (
              <div className="text-sm text-slate-500">Loading stores…</div>
            ) : (
              <div className="overflow-x-auto">
                <SortableTable
                  data={stores}
                  columns={[
                    { label: "Name", key: "name" },
                    { label: "Email", key: "email" },
                    { label: "Address", key: "address" },
                    { label: "Avg Rating", key: "averageRating" },
                  ]}
                />
              </div>
            )}

            
          </div>
        </section>

        {/* Create modals */}
        <AdminCreateUser
          open={showUserModal}
          onClose={() => setShowUserModal(false)}
          onCreated={() => {
            setShowUserModal(false);
            loadUsers();
            // refresh stats
            API.get("/admin/dashboard").then((r) => setStats(r.data)).catch(() => {});
          }}
        />

        <AdminCreateStore
          open={showStoreModal}
          onClose={() => setShowStoreModal(false)}
          onCreated={() => {
            setShowStoreModal(false);
            loadStores();
            API.get("/admin/dashboard").then((r) => setStats(r.data)).catch(() => {});
          }}
        />
      </div>
    </div>
  );
}
