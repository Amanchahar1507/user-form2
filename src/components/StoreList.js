import React, { useEffect, useState } from 'react';
import API from '../api';

export default function StoreList(){
  const [stores,setStores] = useState([]);
  const [q,setQ] = useState('');
  async function load(){
    const res = await API.get(`/stores?q=${encodeURIComponent(q)}`);
    setStores(res.data);
  }
  useEffect(()=>{ load(); }, []);
  const rate = async (storeId, score) => {
    await API.post('/ratings', { storeId, score });
    await load();
  };
  return (
    <div>
      <h2>Stores</h2>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search name or address" />
      <button onClick={load}>Search</button>
      <table>
        <thead><tr><th>Name</th><th>Address</th><th>Avg Rating</th><th>Your Rating</th><th>Action</th></tr></thead>
        <tbody>
          {stores.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.address}</td>
              <td>{s.averageRating ?? '—'}</td>
              <td>{s.userRating ?? '—'}</td>
              <td>
                {[1,2,3,4,5].map(n=>(
                  <button key={n} onClick={()=>rate(s.id,n)}>{n}</button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
