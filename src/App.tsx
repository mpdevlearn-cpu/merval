import React, { useState, useEffect } from 'react';
import { PANELS } from './tickers';
import { BarChart3, Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const App = () => {
  const [data, setData] = useState<{lider: any[], general: any[]}>({ lider: [], general: [] });
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      
      const fetchStock = async (stock: any) => {
        try {
          // Forzamos la URL completa al backend
          const response = await fetch(`http://localhost:3000/api/merval?ticker=${stock.ars}&tickerUsd=${stock.usd || ''}`);
          if (!response.ok) return { ...stock, priceArs: 0, volume: 0 };
          const result = await response.json();
          return { ...stock, ...result };
        } catch (e) {
          return { ...stock, priceArs: 0, volume: 0 };
        }
      };

      const lider = await Promise.all(PANELS.LIDER.map(fetchStock));
      const general = await Promise.all(PANELS.GENERAL.map(fetchStock));

      setData({ lider, general });
      setLoading(false);
    };

    fetchAll();
  }, []);

  const Table = ({ title, stocks }: { title: string, stocks: any[] }) => {
    const maxVol = Math.max(...stocks.map(s => s.volume || 0), 1);

    return (
      <div className="mb-10 bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-5 flex justify-between items-center text-white">
          <h2 className="font-bold flex items-center gap-2 uppercase text-sm italic">
            <BarChart3 size={18} className="text-blue-400" /> {title}
          </h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase font-bold border-b">
            <tr>
              <th className="p-4">Ticker</th>
              <th className="p-4 text-right">Precio Actual</th>
              <th className="p-4 text-right font-normal">Máximo ATH</th>
              <th className="p-4 text-right text-blue-600 font-black italic underline">Recuperación</th>
              <th className="p-4 w-32">Volumen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stocks.sort((a,b) => (b.volume || 0) - (a.volume || 0)).map(s => {
              const isExp = expandedRow === s.ars;
              const price = currency === 'ARS' ? s.priceArs : s.priceUsd;
              const ath = currency === 'ARS' ? s.athArs : s.athUsd;
              const dist = price && ath ? ((ath / price) - 1) * 100 : 0;
              
              if (currency === 'USD' && !s.priceUsd) return null;

              return (
                <React.Fragment key={s.ars}>
                  <tr onClick={() => setExpandedRow(isExp ? null : s.ars)} className="hover:bg-blue-50/50 cursor-pointer">
                    <td className="p-4">
                      <div className="font-black text-slate-800">{s.ars.replace('.BA','')}</div>
                      <div className="text-[9px] text-slate-400 uppercase">{s.name}</div>
                    </td>
                    <td className="p-4 text-right font-mono font-bold">${price?.toLocaleString('es-AR')}</td>
                    <td className="p-4 text-right font-mono text-slate-400 text-xs">${ath?.toLocaleString('es-AR')}</td>
                    <td className={`p-4 text-right font-black ${currency === 'ARS' ? 'text-blue-600' : 'text-emerald-600'}`}>
                      +{dist.toFixed(2)}%
                    </td>
                    <td className="p-4">
                      <div className="h-1 w-full bg-slate-100 rounded-full">
                        <div className="h-full bg-blue-500" style={{ width: `${((s.volume || 0) / maxVol) * 100}%` }} />
                      </div>
                    </td>
                  </tr>
                  {isExp && (
                    <tr>
                      <td colSpan={5} className="p-6 bg-slate-50 border-y">
                        <div className="h-40 w-full">
                          <ResponsiveContainer>
                            <AreaChart data={s.history}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="date" hide />
                              <YAxis hide domain={['dataMin', 'dataMax']} />
                              <Tooltip />
                              <Area type="monotone" dataKey="price" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-slate-400 animate-pulse uppercase tracking-widest"><Activity className="mr-2"/> Conectando con Mercado BYMA...</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black italic tracking-tighter text-slate-900">MERVAL<span className="text-blue-600">PRO</span></h1>
          <div className="flex bg-white p-1 rounded-xl shadow-sm border">
            <button onClick={() => setCurrency('ARS')} className={`px-6 py-2 rounded-lg font-bold text-xs ${currency === 'ARS' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>ARS</button>
            <button onClick={() => setCurrency('USD')} className={`px-6 py-2 rounded-lg font-bold text-xs ${currency === 'USD' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>USD</button>
          </div>
        </header>
        <Table title="Panel Líder" stocks={data.lider} />
        <Table title="Panel General" stocks={data.general} />
      </div>
    </div>
  );
};

export default App;