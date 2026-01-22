'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ProductCard } from '@/components/ProductCard';
import { Zap, RefreshCw, Loader2, Calendar, History } from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dailyStats, setDailyStats] = useState<any>(null);

  const fetchProducts = async (date: string) => {
    setLoading(true);

    // 1. Fetch Products for the selected date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: productData, error } = await supabase
      .from('tiktok_trends')
      .select('*')
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .order('affiliate_potential_score', { ascending: false });

    if (error) console.error('Error fetching products:', error);
    else setProducts(productData || []);

    // 2. Fetch Daily Scrape Log
    const { data: logData } = await supabase
      .from('scrape_logs')
      .select('*')
      .eq('scraped_date', date)
      .order('scraped_at', { ascending: false })
      .limit(1)
      .single();

    setDailyStats(logData);
    setLoading(false);
  };

  const handleScan = async () => {
    // Only allow scanning for "Today"
    const today = new Date().toISOString().split('T')[0];
    if (selectedDate !== today) {
      setSelectedDate(today);
    }

    setScanning(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const result = await res.json();
      if (result.success) {
        await fetchProducts(today);
      } else {
        alert('Scan failed: ' + result.error);
      }
    } catch (e) {
      alert('Error scanning trends');
    }
    setScanning(false);
  };

  useEffect(() => {
    fetchProducts(selectedDate);
  }, [selectedDate]);

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6 border-b border-white/10 pb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[var(--secondary)] to-[var(--primary)] mb-2">
            TikTok Trends
          </h1>
          <p className="text-gray-400">Discover winning affiliate products in Thailand.</p>
        </div>

        <div className="flex flex-col md:flex-row items-end gap-4">
          {/* Date Picker */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg">
            <Calendar size={18} className="text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-white outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={handleScan}
            disabled={scanning || selectedDate !== new Date().toISOString().split('T')[0]}
            className="flex items-center gap-2 px-6 py-3 bg-[var(--primary)] hover:bg-[#e62047] text-white rounded-full font-bold shadow-[0_0_20px_rgba(254,44,85,0.4)] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale"
            title={selectedDate !== new Date().toISOString().split('T')[0] ? "Can only scan for today" : "Scan FireCrawl"}
          >
            {scanning ? (
              <>
                <Loader2 className="animate-spin" /> Scanning...
              </>
            ) : (
              <>
                <Zap className="fill-current" /> Scan New Trends
              </>
            )}
          </button>
        </div>
      </header>

      {/* Summary Stats */}
      {dailyStats && (
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-panel p-4 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className="text-lg font-bold text-green-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span> Completed
              </p>
            </div>
            <History className="text-gray-600" />
          </div>
          <div className="glass-panel p-4 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Last Scraped</p>
              <p className="text-lg font-bold">
                {new Date(dailyStats.scraped_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Daily Cache
            </div>
          </div>
          <div className="glass-panel p-4 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Products Found</p>
              <p className="text-2xl font-black text-[var(--secondary)]">{dailyStats.total_products_found}</p>
            </div>
            <Zap className="text-[var(--secondary)] opacity-50" />
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-[var(--secondary)]" size={48} />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <p className="text-xl text-gray-400 mb-4">No trends found for {selectedDate}.</p>
          {selectedDate === new Date().toISOString().split('T')[0] && (
            <p className="text-gray-500">Click "Scan New Trends" to start finding products!</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
