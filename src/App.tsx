import React, { useState, useEffect } from 'react';
import { PANELS } from './tickers';
import { Download, Table as TableIcon, TrendingUp, RefreshCw } from 'lucide-react';
import UpsideChart from './UpsideChart';

const App = () => {
  const [data, setData] = useState<{lider: any[], general: any[]}>({ lider: [], general: [] });
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS');
  const [view, setView] = useState<'table' | 'chart'>('table');

  const fetchData = async () => {
    setLoading(true);
    const fetchSet = async (list: any[]) => {
      const results = [];
      // Carga secuencial para no saturar a Yahoo
      for (const stock of list) {
        try {
          const res = await fetch(`http://localhost:3000/api/merval?ticker=${stock.ars}&tickerUsd=${stock.usd || ''}`);
          const json = await res.json();
          results.push({ ...stock, ...json });
        } catch (e) { results.push({ ...stock, priceArs: 0 }); }
      }
      return results;
    };

    const l = await fetchSet(PANELS.LIDER);
    const g = await fetchSet(PANELS.GENERAL);
    setData({ lider: l, general: g });
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const exportExcel = async () => {
    const all = [...data.lider, ...data.general].map(s => ({
      Ticker: s.ars.replace('.BA',''),
      Precio: currency === 'ARS' ? s.priceArs : s.priceUsd,
      ATH: currency === 'ARS' ? s.athArs : s.athUsd,
      Upside: s.priceArs ? `${(((s.athArs/s.priceArs)-1)*100).toFixed(2)}%` : '0%'
    }));
    await fetch('http://localhost:3000/api/export-excel', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ data: all })
    });
    alert("Monitor_BYMA.xlsx generado en la raíz del proyecto.");
  };

  const Table = ({ title, stocks }: any) => (
    <div className="mb-12 bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden font-sans">
      <div className="bg-slate-900 px-8 py-6 text-white font-black text-xs tracking-widest uppercase italic">{title}</div>
      <table className="w-full text-left">
        <thead className="bg-slate-50/50 border-b text-[10px] font-black text-slate-400 uppercase">
          <tr><th className="px-8 py-5">Ticker</th><th className="px-8 py-5 text-right">Precio</th><th className="px-8 py-5 text-right">ATH</th><th className="px-8 py-5 text-right text-red-600">Recovery</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {stocks.map((s: any) => {
            const p = currency === 'ARS' ? s.priceArs : s.priceUsd;
            const a = currency === 'ARS' ? s.athArs : s.athUsd;
            const up = (p && a) ? ((a/p)-1)*100 : 0;
            return (
              <tr key={s.ars} className="hover:bg-slate-50 transition-all">
                <td className="px-8 py-5 font-black text-slate-800">{s.ars.replace('.BA','')}</td>
                <td className="px-8 py-5 text-right font-mono font-bold text-slate-700">{p ? `$${p.toLocaleString()}` : '--'}</td>
                <td className="px-8 py-5 text-right font-mono text-slate-400 text-xs">${a?.toLocaleString()}</td>
                <td className={`px-8 py-5 text-right font-black ${up > 0 ? 'text-red-600' : 'text-slate-200'}`}>{up > 0 ? `+${up.toFixed(1)}%` : '0%'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <RefreshCw className="animate-spin text-blue-600 mb-4" size={40} />
      <div className="font-black text-slate-900 text-xl tracking-widest uppercase">Consultando BYMA...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-16">
          <h1 className="text-4xl font-black italic tracking-tighter text-slate-900">MERVAL<span className="text-blue-600">PRO</span></h1>
          <div className="flex gap-3">
            <button onClick={exportExcel} className="px-5 py-3 bg-emerald-600 text-white rounded-2xl shadow-xl hover:scale-105 transition-all"><Download size={20}/></button>
            <div className="flex bg-white p-1.5 rounded-2xl shadow-xl border border-slate-100">
              <button onClick={() => setView('table')} className={`p-3 rounded-xl ${view === 'table' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}><TableIcon size={20}/></button>
              <button onClick={() => setView('chart')} className={`p-3 rounded-xl ${view === 'chart' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}><TrendingUp size={20}/></button>
            </div>
          </div>
        </header>
        {view === 'table' ? (<><Table title="Panel Líder" stocks={data.lider} /><Table title="Panel General" stocks={data.general} /></>) : <UpsideChart data={data} currency={currency} />}
      </div>
    </div>
  );
};

export default App;