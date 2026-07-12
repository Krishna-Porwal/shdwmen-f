"use client";
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

export default function CodAnalyticsPage() {
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = localStorage.getItem('merchant_token');
      const res = await fetch(`${API_BASE_URL}/merchant/analytics/cod?page=${page}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { setLoading(false); return; }
      const json = await res.json();
      setData(json.data || []);
      setLoading(false);
    };
    fetchData();
  }, [page]);

  const exportCsv = async () => {
    const token = localStorage.getItem('merchant_token');
    const res = await fetch(`${API_BASE_URL}/merchant/analytics/cod?page=${page}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const json = await res.json();
    const rows = json.data || [];
    const { downloadCsvFromJson } = await import('@/lib/downloadCsv');
    downloadCsvFromJson('cod_orders.csv', rows, ['id','total_amount','status','created_at']);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">COD Analytics</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={exportCsv} className="px-3 py-2 bg-gray-800 rounded">Export CSV</button>
      </div>
      {loading ? <p>Loading...</p> : (
        <div className="bg-gray-900 p-4 rounded">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm"><th>Order</th><th>Amount</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {data.map((o:any)=>(<tr key={o.id} className="border-t border-gray-800"><td>{o.id}</td><td>₹{Number(o.total_amount).toLocaleString()}</td><td>{o.status}</td><td>{new Date(o.created_at).toLocaleString()}</td></tr>))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex gap-2">
        <button disabled={page<=1} onClick={() => setPage((p)=>Math.max(1,p-1))} className="px-3 py-2 bg-gray-800 rounded">Prev</button>
        <button onClick={() => setPage((p)=>p+1)} className="px-3 py-2 bg-gray-800 rounded">Next</button>
      </div>
    </div>
  );
}
