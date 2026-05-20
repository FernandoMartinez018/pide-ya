import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart3, TrendingUp, Users, Activity, ExternalLink } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { REGIONS, CountryCode } from '../types';

export const AnalyticsBoard: React.FC = () => {
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      setStats(data);
    };
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 bg-gray-50 border-t border-gray-200 mt-12 mb-20">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-brand-green uppercase tracking-tighter">PideYa Global Ops</h2>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Consistencia Eventual • Latencia: ~45ms</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-xl shadow-sm">
             <div className="w-2 h-2 bg-brand-orange rounded-full animate-pulse" />
             <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Sistema Operativo</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Ventas Globales', value: '$1.4M', icon: TrendingUp, color: 'text-brand-orange' },
            { label: 'Repartidores Activos', value: '2,842', icon: Users, color: 'text-brand-green' },
            { label: 'Salud de Red', value: '99.9%', icon: Activity, color: 'text-emerald-500' },
            { label: 'Promedio Entrega', value: '22m', icon: BarChart3, color: 'text-amber-600' },
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <item.icon className={cn("w-6 h-6", item.color)} />
                <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">+18%</span>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
              <p className="text-2xl font-black text-brand-green">{item.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-black text-[10px] text-brand-green uppercase tracking-widest">Distribución de Ventas Regionales</h3>
            <ExternalLink className="w-4 h-4 text-gray-400" />
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {stats.map((s, i) => {
                const config = REGIONS[s.region as CountryCode];
                return (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-12 text-[10px] font-black text-gray-400">{s.region}</div>
                    <div className="flex-1 bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (s.sales / 500000) * 100)}%` }}
                        className="h-full bg-brand-orange"
                      />
                    </div>
                    <div className="w-32 text-[11px] font-mono text-brand-green font-bold text-right">
                      {formatCurrency(s.sales, config.currency, config.symbol, config.locale)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
