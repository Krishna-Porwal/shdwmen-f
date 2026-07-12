"use client";
import { useEffect, useState } from 'react';
import SmallChart from '@/components/SmallChart';
import { API_BASE_URL } from '@/lib/api.config';

export default function TotalRevenuePage() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = localStorage.getItem('merchant_token');
      const res = await fetch(`${API_BASE_URL}/merchant/analytics/revenue`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { setLoading(false); return; }
      const json = await res.json();
      setSummary(json);
      setLoading(false);
    };
    fetchData();
  }, []);

  const exportCsv = async () => {
    if (!summary) return;
    const rows = (summary.timeseries || []).map((t:any)=>({ day: t.day, revenue: t.revenue }));
    const { downloadCsvFromJson } = await import('@/lib/downloadCsv');
    downloadCsvFromJson('revenue_timeseries.csv', rows, ['day','revenue']);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Total Revenue</h2>
      {loading ? <p>Loading...</p> : (
        <div>
          <div className="mb-4 flex gap-2">
            <button onClick={exportCsv} className="px-3 py-2 bg-gray-800 rounded">Export CSV</button>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-900 p-4 rounded">Total Revenue<br/><strong>₹{Number(summary.totalRevenue).toLocaleString()}</strong></div>
            <div className="bg-gray-900 p-4 rounded">Online Revenue<br/><strong>₹{Number(summary.onlineRevenue).toLocaleString()}</strong></div>
            <div className="bg-gray-900 p-4 rounded">COD Revenue<br/><strong>₹{Number(summary.codRevenue).toLocaleString()}</strong></div>
          </div>
          <div className="bg-gray-900 p-4 rounded">
            <SmallChart data={(summary.timeseries||[]).map((d:any)=>({day:d.day,value:Number(d.revenue)}))} />
          </div>
        </div>
      )}
    </div>
  );
}
