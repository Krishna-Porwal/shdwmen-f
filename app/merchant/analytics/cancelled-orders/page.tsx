"use client";
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';
import SmallChart from '@/components/SmallChart';

export default function CancelledOrdersPage() {
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [daily, setDaily] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = localStorage.getItem('merchant_token');
      const res = await fetch(`${API_BASE_URL}/merchant/analytics/cancelled-orders?page=${page}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { setLoading(false); return; }
      const json = await res.json();
      setData(json.data || []);
      // build daily counts from returned data
      const counts: Record<string, number> = {};
      (json.data || []).forEach((r:any)=>{
        const d = r.cancelled_at ? r.cancelled_at.split('T')[0] : new Date(r.created_at).toISOString().split('T')[0];
        counts[d] = (counts[d]||0)+1;
      });
      setDaily(Object.keys(counts).sort().map(k=>({day:k,value:counts[k]})));
      setLoading(false);
    };
    fetchData();
  }, [page]);

  const exportCsv = async () => {
    const token = localStorage.getItem('merchant_token');
    const res = await fetch(`${API_BASE_URL}/merchant/analytics/cancelled-orders?page=${page}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const json = await res.json();
    const rows = json.data || [];
    const { downloadCsvFromJson } = await import('@/lib/downloadCsv');
    downloadCsvFromJson('cancelled_orders.csv', rows, ['id','cancelled_by','cancel_reason','cancelled_at']);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Cancelled Orders</h2>
      <div className="mb-6 flex items-center justify-between">
        <SmallChart data={daily} />
        <button onClick={exportCsv} className="px-3 py-2 bg-gray-800 rounded">Export CSV</button>
      </div>
      {loading ? <p>Loading...</p> : (
        <div className="bg-gray-900 p-4 rounded">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm"><th>Order</th><th>Cancelled By</th><th>Reason</th><th>Cancelled At</th></tr>
              </thead>
              <tbody>
                {data.map((o:any)=>(<tr key={o.id} className="border-t border-gray-800"><td>{o.id}</td><td>{o.cancelled_by}</td><td>{o.cancel_reason||o.cancel_reason_type}</td><td>{o.cancelled_at ? new Date(o.cancelled_at).toLocaleString() : '-'}</td></tr>))}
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
