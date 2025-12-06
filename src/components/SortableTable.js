
import React, { useMemo, useState } from 'react';

export default function SortableTable({ data = [], columns = [] }){
  const [sortBy, setSortBy] = useState(null);
  const [dir, setDir] = useState('asc');

  const sorted = useMemo(() => {
    if (!sortBy) return data;
    const items = [...data];
    items.sort((a,b) => {
      const A = a[sortBy] ?? '';
      const B = b[sortBy] ?? '';
      if (typeof A === 'number' && typeof B === 'number') return dir === 'asc' ? A - B : B - A;
      return dir === 'asc' ? String(A).localeCompare(String(B)) : String(B).localeCompare(String(A));
    });
    return items;
  }, [data, sortBy, dir]);

  function handleSort(key){
    if (sortBy === key) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setDir('asc'); }
  }

  return (
    <table style={{width:'100%', borderCollapse:'collapse'}}>
      <thead>
        <tr>
          {columns.map(c => (
            <th key={c.key} onClick={() => handleSort(c.key)} style={{cursor:'pointer', borderBottom:'1px solid #ddd', padding:8}}>
              {c.label} {sortBy === c.key ? (dir === 'asc' ? '▲' : '▼') : ''}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row, idx) => (
          <tr key={row.id ?? idx} style={{borderBottom:'1px solid #eee'}}>
            {columns.map(c => (
              <td key={c.key} style={{padding:8}}>
                { (row[c.key] === null || row[c.key] === undefined) ? '—' : row[c.key] }
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
