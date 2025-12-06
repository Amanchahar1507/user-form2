
import React, { useEffect, useState } from "react";
import API from "../api";
import { getUser, logout } from "../utils/auth";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const user = getUser();
  const navigate = useNavigate();

  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  const [stores, setStores] = useState([]);
  const [q, setQ] = useState("");
  const [loadingStores, setLoadingStores] = useState(false);
  const [ratingLoadingId, setRatingLoadingId] = useState(null);

  useEffect(() => {
    loadStores();
   
  }, []);

  async function loadStores(query = "") {
    try {
      setLoadingStores(true);
      const res = await API.get(`/stores?q=${encodeURIComponent(query)}`);
     
      setStores(res.data || []);
    } catch (err) {
      console.error("Failed to load stores", err);
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  }

  async function handleSearch(e) {
    e?.preventDefault();
    loadStores(q);
  }

  async function submitRating(storeId, score) {
    try {
      setRatingLoadingId(storeId);
      
      await API.post("/ratings", { storeId, score });
      
      await loadStores(q);
    } catch (err) {
      console.error("Submit rating failed", err);
      alert(err.response?.data?.message || "Failed to submit rating");
    } finally {
      setRatingLoadingId(null);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMsg("");
    
    if (!oldPassword || !newPassword) {
      setPwMsg("Fill both fields");
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 16) {
      setPwMsg("Password must be 8–16 characters");
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setPwMsg("Password must include at least one uppercase letter");
      return;
    }
    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setPwMsg("Password must include at least one special character");
      return;
    }

    try {
      await API.post("/auth/change-password", { oldPassword, newPassword });
      alert("Password changed. Please log in again.");
      logout();
      navigate("/login");
    } catch (err) {
      console.error("Change password error", err);
      setPwMsg(err.response?.data?.message || "Failed to change password");
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md text-center">
          <h2 className="text-lg font-semibold">Not signed in</h2>
          <p className="text-sm text-slate-500 mt-2">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile & Password */}
        <aside className="card col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-800">{user.name}</h2>
              <p className="text-sm text-slate-500">{user.email}</p>
              <p className="text-sm text-slate-500 mt-1">Role: <span className="font-medium">{user.role}</span></p>
            </div>
            <div>
              <button
                onClick={handleLogout}
                className="px-3 py-1 rounded-md bg-red-600 text-white text-sm hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>

          <hr className="my-4" />

          <h3 className="text-md font-medium text-slate-700 mb-2">Change password</h3>
          {pwMsg && <div className="mb-2 text-sm text-red-600">{pwMsg}</div>}
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="text-sm text-slate-600 block mb-1">Old password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOld(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Old password"
              />
            </div>

            <div>
              <label className="text-sm text-slate-600 block mb-1">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNew(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="New password (8-16 chars, 1 uppercase, 1 special)"
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 bg-brand-500 text-white rounded-md">
                Update password
              </button>
            </div>
          </form>
        </aside>

        {/* Right: Stores list */}
        <main className="col-span-2">
          <div className="card mb-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">Stores</h3>
                <p className="text-sm text-slate-500">Browse all stores and submit ratings (1–5).</p>
              </div>

              <form onSubmit={handleSearch} className="flex gap-2 items-center w-full md:w-auto">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name or address"
                  className="px-3 py-2 border rounded-md w-full md:w-80"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-brand-500 text-white rounded-md"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => { setQ(""); loadStores(); }}
                  className="px-3 py-2 border rounded-md"
                >
                  Reset
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-4">
            {loadingStores ? (
              <div className="text-sm text-slate-500">Loading stores…</div>
            ) : stores.length === 0 ? (
              <div className="text-sm text-slate-500">No stores found.</div>
            ) : (
              stores.map((s) => {
                const avg = s.averageRating ?? null;
                const userRating = s.userRating ?? null;
                return (
                  <div key={s.id} className="card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-lg font-semibold text-slate-800">{s.name}</h4>
                          <p className="text-sm text-slate-500">{s.address}</p>
                        </div>
                        <div className="text-sm text-slate-500 text-right">
                          <div>Avg: <span className="font-medium">{avg ?? "—"}</span></div>
                          <div className="mt-1">Your rating: <span className="font-medium">{userRating ?? "—"}</span></div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        <div className="text-sm text-slate-600 mr-2">Rate:</div>
                        {[1,2,3,4,5].map((n) => {
                          const selected = userRating === n;
                          return (
                            <button
                              key={n}
                              disabled={ratingLoadingId === s.id}
                              onClick={() => submitRating(s.id, n)}
                              className={`px-2 py-1 rounded-md border ${selected ? "bg-brand-500 text-white" : "bg-white"} hover:opacity-90`}
                              title={selected ? `Change to ${n}` : `Rate ${n}`}
                            >
                              {n} ★
                            </button>
                          );
                        })}
                        {ratingLoadingId === s.id && <div className="text-sm text-slate-500">Saving…</div>}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
