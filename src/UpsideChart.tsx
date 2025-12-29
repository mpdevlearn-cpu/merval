import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const UpsideChart = ({ data, currency }: { data: any, currency: 'ARS' | 'USD' }) => {
  const [panel, setPanel] = useState<'lider' | 'general'>('lider');
  
  const processed = data[panel]
    .map((s: any) => {
      const p = currency === 'ARS' ? s.priceArs : s.priceUsd;
      const a = currency === 'ARS' ? s.athArs : s.athUsd;
      const upside = (p && a && p > 0) ? ((a / p) - 1) * 100 : 0;
      return { ticker: s.ars.replace('.BA',''), upside: upside > 0 ? upside : 0, p, a };
    })
    .filter((s: any) => s.p > 0)
    .sort((a: any, b: any) => b.upside - a.upside);

  return (
    <div className="bg-[#0a0a0a] p-8 rounded-[2rem] border border-neutral-800 shadow-2xl">
      <div className="flex justify-between items-center mb-12">
        <div className="flex bg-neutral-900/50 p-1.5 rounded-2xl border border-neutral-800">
          {['lider', 'general'].map((tab) => (
            <button key={tab} onClick={() => setPanel(tab as any)} 
              className={`px-8 py-2.5 rounded-xl text-[11px] font-black transition-all ${panel === tab ? 'bg-red-600 text-white' : 'text-neutral-500'}`}>
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[500px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={processed} margin={{ bottom: 40 }}>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke="#1a1a1a" />
            <XAxis dataKey="ticker" angle={-90} textAnchor="end" interval={0} fontSize={10} stroke="#444" />
            <YAxis stroke="#444" fontSize={10} />
            <Tooltip 
              cursor={{ fill: '#ffffff05' }}
              content={({ active, payload }: any) => {
                if (!active || !payload[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="bg-neutral-900 border border-neutral-700 p-4 rounded-xl shadow-2xl font-mono text-[11px]">
                    <p className="text-red-500 font-black text-sm mb-2">{d.ticker}</p>
                    <p className="text-white">Upside: +{d.upside.toFixed(1)}%</p>
                    <p className="text-neutral-500">Precio: ${d.p?.toLocaleString()}</p>
                  </div>
                );
              }}
            />
            <Bar dataKey="upside" radius={[3, 3, 0, 0]} barSize={22}>
              {processed.map((e:any, i:number) => (
                <Cell key={i} fill={e.upside > 30 ? '#dc2626' : '#262626'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UpsideChart;