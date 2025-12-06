
import React, { useEffect, useState } from 'react';
import API from '../api';
import { getUser, logout } from '../utils/auth';
import { useNavigate } from 'react-router-dom';

export default function StoreOwnerDashboard() {
  const currentUser = getUser();
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [ratingUsers, setRatingUsers] = useState({});
  const [loadingStores, setLoadingStores] = useState(false);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    loadOwnerStores();
  }, []);

  async function loadOwnerStores() {
    setLoadingStores(true);
    try {
      const res = await API.get('/stores');
      const my = (res.data || []).filter(s => s.ownerId === (currentUser?.id || null));
      setStores(my);
      if (my.length) {
        const firstId = my[0].id;
        setSelectedStoreId(firstId);
        await loadRatings(firstId);
      } else {
        setSelectedStoreId(null);
        setRatings([]);
        setRatingUsers({});
      }
    } catch (err) {
      console.error(err);
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  }

  async function loadRatings(storeId) {
    setLoadingRatings(true);
    try {
      const res = await API.get(`/ratings/by-store/${storeId}`);
      const list = res.data || [];
      setRatings(list);
      const userIds = Array.from(new Set(list.map(r => r.userId).filter(Boolean)));
      const usersMap = {};
      await Promise.all(userIds.map(async id => {
        try {
          const uRes = await API.get(`/auth/user/${id}`);
          usersMap[id] = uRes.data;
        } catch (e) {
          usersMap[id] = { id, name: `User ${id}`, email: '' };
        }
      }));
      setRatingUsers(usersMap);
    } catch (err) {
      console.error(err);
      setRatings([]);
      setRatingUsers({});
    } finally {
      setLoadingRatings(false);
    }
  }

  function handleSelectStore(sid) {
    setSelectedStoreId(sid);
    loadRatings(sid);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMsg('');
    if (!oldPassword || !newPassword) {
      setPwMsg('Please fill both fields');
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 16) {
      setPwMsg('Password must be 8–16 characters');
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setPwMsg('Password must include at least one uppercase letter');
      return;
    }
    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setPwMsg('Password must include at least one special character');
      return;
    }
    try {
      await API.post('/auth/change-password', { oldPassword, newPassword });
      setActionMsg('Password changed. Please log in again.');
      logout();
      navigate('/login');
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Failed to change password');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function getSelectedStore() {
    return stores.find(s => s.id === selectedStoreId) || null;
  }

  function calculateAverageFromRatings() {
    if (!ratings.length) return '—';
    const sum = ratings.reduce((acc, r) => acc + Number(r.score), 0);
    return (sum / ratings.length).toFixed(2);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="col-span-1 bg-white shadow rounded-2xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{currentUser?.name}</h2>
              <p className="text-sm text-slate-500">{currentUser?.email}</p>
              <p className="text-xs text-slate-400 mt-1">Role: <span className="font-medium">{currentUser?.role}</span></p>
            </div>
            <div>
              <button onClick={handleLogout} className="px-3 py-1 rounded-md bg-red-600 text-white text-sm hover:bg-red-700">Logout</button>
            </div>
          </div>

          <hr className="my-4" />

          <h3 className="text-md font-medium text-slate-700 mb-3">Change password</h3>
          {pwMsg && <div className="mb-3 text-sm text-red-600">{pwMsg}</div>}
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Old password</label>
              <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md" placeholder="Old password" />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">New password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md" placeholder="New password" />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 rounded-md bg-brand-500 text-white">Update password</button>
            </div>
          </form>

          {actionMsg && <div className="mt-3 text-sm text-green-600">{actionMsg}</div>}
        </aside>

        <main className="col-span-3">
          <div className="bg-white shadow rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">Your stores</h3>
                <p className="text-sm text-slate-500">Select a store to view ratings and users who submitted them.</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingStores ? (
                <div className="text-sm text-slate-500">Loading stores…</div>
              ) : stores.length === 0 ? (
                <div className="text-sm text-slate-500">You have no stores yet.</div>
              ) : stores.map(s => (
                <button key={s.id} onClick={() => handleSelectStore(s.id)} className={`text-left p-4 rounded-lg border ${selectedStoreId === s.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white'} hover:shadow`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-800">{s.name}</div>
                      <div className="text-sm text-slate-500">{s.address}</div>
                    </div>
                    <div className="text-sm text-slate-600 text-right">
                      <div>Avg</div>
                      <div className="font-medium">{s.averageRating ?? '—'}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white shadow rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Ratings for store</h3>
              <div className="text-sm text-slate-500">
                Average: <span className="font-medium">{getSelectedStore() ? (getSelectedStore().averageRating ?? calculateAverageFromRatings()) : '—'}</span>
              </div>
            </div>

            {!selectedStoreId ? (
              <div className="text-sm text-slate-500">Select a store to view ratings</div>
            ) : (
              <>
                {loadingRatings ? (
                  <div className="text-sm text-slate-500">Loading ratings…</div>
                ) : ratings.length === 0 ? (
                  <div className="text-sm text-slate-500">No ratings yet for this store.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-sm text-slate-500">
                          <th className="py-2 pr-4">User</th>
                          <th className="py-2 pr-4">Email</th>
                          <th className="py-2 pr-4">Score</th>
                          <th className="py-2 pr-4">Submitted At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ratings.map(r => {
                          const u = ratingUsers[r.userId] || null;
                          return (
                            <tr key={r.id} className="border-t">
                              <td className="py-3 pr-4">
                                <div className="font-medium text-slate-800">{u?.name ?? `User ${r.userId}`}</div>
                              </td>
                              <td className="py-3 pr-4 text-sm text-slate-600">{u?.email ?? ''}</td>
                              <td className="py-3 pr-4">{r.score}</td>
                              <td className="py-3 pr-4 text-sm text-slate-600">{new Date(r.createdAt).toLocaleString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
