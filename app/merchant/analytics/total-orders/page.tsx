"use client";
import { useEffect, useState } from 'react';
import SmallChart from '@/components/SmallChart';
import { API_BASE_URL } from '@/lib/api.config';

export default function TotalOrdersPage() {
  const [data, setData] = useState<any[]>([]);
  const [daily, setDaily] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = localStorage.getItem('merchant_token');
      const res = await fetch(`${API_BASE_URL}/merchant/analytics/total-orders?page=${page}&search=${encodeURIComponent(query)}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { setLoading(false); return; }
      const json = await res.json();
      setData(json.data || []);
      setDaily((json.daily || []).map((d: any) => ({ day: d.day, value: Number(d.orders) })));
      setLoading(false);
    };
    fetchData();
  }, [page, query]);

  const exportCsv = async () => {
    const token = localStorage.getItem('merchant_token');
    const res = await fetch(`${API_BASE_URL}/merchant/analytics/total-orders?page=${page}&search=${encodeURIComponent(query)}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const json = await res.json();
    const rows = json.data || [];
    const csvRows = rows.map((r:any)=>({ id: r.id, total_amount: r.total_amount, status: r.status, payment_method: r.payment_method, created_at: r.created_at }));
    const { downloadCsvFromJson } = await import('@/lib/downloadCsv');
    downloadCsvFromJson('total_orders.csv', csvRows, ['id','total_amount','status','payment_method','created_at']);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Total Orders</h2>
      <div className="mb-4 flex gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search orders" className="px-3 py-2 bg-gray-900 rounded" />
        <button onClick={() => window.location.reload()} className="px-3 py-2 bg-accent rounded">Refresh</button>
        <button onClick={exportCsv} className="px-3 py-2 bg-gray-800 rounded">Export CSV</button>
      </div>
      <div className="mb-6">
        <SmallChart data={daily} />
      </div>
      {loading ? <p>Loading...</p> : (
        <div className="overflow-x-auto bg-gray-900 p-4 rounded">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm">
                <th className="py-2">Order ID</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
                <th className="py-2">Payment</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.map((o: any) => (
                <tr key={o.id} className="border-t border-gray-800">
                  <td className="py-2">{o.id}</td>
                  <td className="py-2">₹{Number(o.total_amount).toLocaleString()}</td>
                  <td className="py-2">{o.status}</td>
                  <td className="py-2">{o.payment_method}</td>
                  <td className="py-2">{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex gap-2">
        <button disabled={page<=1} onClick={() => setPage((p) => Math.max(1, p-1))} className="px-3 py-2 bg-gray-800 rounded">Prev</button>
        <button onClick={() => setPage((p) => p+1)} className="px-3 py-2 bg-gray-800 rounded">Next</button>
      </div>
    </div>
  );
}
