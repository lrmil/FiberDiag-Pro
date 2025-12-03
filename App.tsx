import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Activity, 
  Moon, 
  Sun, 
  Wifi, 
  Zap, 
  Server, 
  Globe, 
  Router, 
  AlertTriangle, 
  Terminal,
  Cpu,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { NetworkStats, PingPoint, OnuData, IspInfo } from './types';
import { fetchOnuData, fetchIspInfo, simulatePing } from './services/networkSim';
import { analyzeNetworkHealth } from './services/geminiService';
import { StatCard } from './components/StatCard';
import { PingChart } from './components/PingChart';
import { SpeedTestMini } from './components/SpeedTestMini';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<'router' | 'onu'>('onu');
  
  // Network State
  const [pingHistory, setPingHistory] = useState<PingPoint[]>([]);
  const [stats, setStats] = useState<NetworkStats>({
    avgPing: 0,
    jitter: 0,
    packetLoss: 0,
    packetsSent: 0,
    packetsLost: 0
  });
  
  // Hardware State
  const [onuData, setOnuData] = useState<OnuData | null>(null);
  const [ispInfo, setIspInfo] = useState<IspInfo | null>(null);
  
  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Initial Fetch
  useEffect(() => {
    fetchOnuData().then(setOnuData);
    fetchIspInfo().then(setIspInfo);
  }, []);

  // Continuous Ping Logic
  useEffect(() => {
    const interval = setInterval(async () => {
      const latency = await simulatePing();
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setPingHistory(prev => {
        const newPoint: PingPoint = {
          time: timeStr,
          latency: latency || 0,
          status: latency === null ? 'timeout' : latency > 50 ? 'high' : 'ok'
        };
        const newHistory = [...prev, newPoint].slice(-60); // Keep last 60 seconds
        return newHistory;
      });

      setStats(prev => {
        const isLoss = latency === null;
        const sent = prev.packetsSent + 1;
        const lost = isLoss ? prev.packetsLost + 1 : prev.packetsLost;
        
        // Jitter Calculation
        let newJitter = prev.jitter;
        if (!isLoss && pingHistory.length > 0) {
          const lastValid = [...pingHistory].reverse().find(p => p.status !== 'timeout');
          if (lastValid) {
            const currentJitter = Math.abs(latency! - lastValid.latency);
            // Exponential moving average for smoother jitter
            newJitter = (prev.jitter * 0.9) + (currentJitter * 0.1); 
          }
        }
        
        // Avg Ping Calculation
        let newAvg = prev.avgPing;
        if (!isLoss) {
             newAvg = (prev.avgPing * 0.95) + (latency! * 0.05); // Smooth average
        }

        return {
          avgPing: newAvg,
          jitter: newJitter,
          packetLoss: (lost / sent) * 100,
          packetsSent: sent,
          packetsLost: lost
        };
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [pingHistory]);

  const handleAiAnalyze = async () => {
    if (!onuData) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);
    const result = await analyzeNetworkHealth(stats, onuData);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const getSignalColor = (dbm: number) => {
    if (dbm > -8) return 'text-yellow-500'; // Too hot
    if (dbm < -27) return 'text-red-500';   // Too weak
    return 'text-emerald-500';              // Good
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans selection:bg-cyan-500 selection:text-white">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8 flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Activity className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">FiberDiag Pro</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              v2.4.0 • {ispInfo?.isp || 'Detecting ISP...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Primary Stats & Chart */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Top Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard 
              title="Avg Ping" 
              value={stats.avgPing.toFixed(1)} 
              unit="ms" 
              icon={<Zap size={20} />} 
              color="blue"
            />
             <StatCard 
              title="Jitter" 
              value={stats.jitter.toFixed(1)} 
              unit="ms" 
              icon={<Activity size={20} />} 
              color="purple"
            />
             <StatCard 
              title="Packet Loss" 
              value={stats.packetLoss.toFixed(2)} 
              unit="%" 
              icon={<AlertTriangle size={20} />} 
              color={stats.packetLoss > 1 ? 'red' : 'green'}
            />
            {onuData ? (
               <StatCard 
               title="Laser Rx" 
               value={onuData.rxPower.toFixed(2)} 
               unit="dBm" 
               icon={<Wifi size={20} />} 
               color={onuData.rxPower < -27 || onuData.rxPower > -8 ? 'red' : 'green'}
             />
            ) : (
              <div className="p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center">
                <span className="text-xs text-slate-500">Loading ONU...</span>
              </div>
            )}
          </div>

          {/* Main Chart Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-6">
               <div className="flex gap-4">
                 <button 
                  onClick={() => setActiveTab('onu')}
                  className={`pb-2 text-sm font-semibold transition-colors border-b-2 ${activeTab === 'onu' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                 >
                   ONU Latency
                 </button>
                 <button 
                  onClick={() => setActiveTab('router')}
                  className={`pb-2 text-sm font-semibold transition-colors border-b-2 ${activeTab === 'router' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                 >
                   Router Gateway
                 </button>
               </div>
               <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  LIVE MONITORING
               </div>
            </div>
            
            <PingChart data={pingHistory} />
            
            <div className="mt-4 flex gap-4 text-xs text-slate-500 dark:text-slate-400 font-mono bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
               <span>SENT: {stats.packetsSent}</span>
               <span className="text-red-500">LOST: {stats.packetsLost}</span>
               <span>TARGET: {activeTab === 'onu' ? '192.168.100.1' : '192.168.1.1'}</span>
            </div>
          </div>

          {/* AI Analysis Section */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 p-6 rounded-2xl border border-indigo-100 dark:border-slate-700">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-900 dark:text-white">
                <Sparkles size={18} className="text-purple-500" />
                AI Network Doctor
              </h3>
              <button 
                onClick={handleAiAnalyze}
                disabled={isAnalyzing}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>Analyzing...</>
                ) : (
                  <>
                    <RefreshCw size={14} /> Analyze Diagnostics
                  </>
                )}
              </button>
            </div>
            
            <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm p-4 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 min-h-[80px]">
              {aiAnalysis ? (
                 <p className="animate-in fade-in duration-500">{aiAnalysis}</p>
              ) : (
                <p className="text-slate-500 italic">Click analyze to get a Gemini-powered assessment of your optical signal levels and latency patterns.</p>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Hardware Details & Tools */}
        <div className="space-y-6">
          
          <SpeedTestMini />

          {/* Hardware Stats Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
              <Server size={16} /> Device Information
            </h3>
            
            {onuData ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
                  <span className="text-sm text-slate-500">ONU MAC</span>
                  <span className="text-sm font-mono font-medium bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded select-all">{onuData.mac}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
                  <span className="text-sm text-slate-500">Optical Rx Power</span>
                  <span className={`text-sm font-mono font-bold ${getSignalColor(onuData.rxPower)}`}>
                    {onuData.rxPower.toFixed(2)} dBm
                  </span>
                </div>
                 <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
                  <span className="text-sm text-slate-500">Optical Tx Power</span>
                  <span className="text-sm font-mono font-medium text-slate-700 dark:text-slate-300">{onuData.txPower} dBm</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
                  <span className="text-sm text-slate-500">Temperature</span>
                  <span className="text-sm font-mono font-medium text-slate-700 dark:text-slate-300">{onuData.temperature}°C</span>
                </div>
                 <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-slate-500">Status</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    {onuData.status}
                  </span>
                </div>
              </div>
            ) : (
               <div className="animate-pulse space-y-3">
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
               </div>
            )}
          </div>

          {/* ISP Info Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
             <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
              <Globe size={16} /> WAN Details
            </h3>
            {ispInfo ? (
              <div className="space-y-4">
                 <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded text-blue-600 dark:text-blue-400">
                       <Router size={16} />
                    </div>
                    <div>
                       <p className="text-xs text-slate-500">Public IP</p>
                       <p className="text-sm font-bold text-slate-800 dark:text-white">{ispInfo.ip}</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 bg-purple-50 dark:bg-purple-900/30 rounded text-purple-600 dark:text-purple-400">
                       <Server size={16} />
                    </div>
                    <div>
                       <p className="text-xs text-slate-500">Provider</p>
                       <p className="text-sm font-medium text-slate-800 dark:text-white">{ispInfo.isp}</p>
                       <p className="text-xs text-slate-400">{ispInfo.asn}</p>
                    </div>
                 </div>
                 <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-2">
                    <button className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                      <Terminal size={12} /> Traceroute
                    </button>
                    <button className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                      <Cpu size={12} /> Router CP
                    </button>
                 </div>
              </div>
            ) : (
                <div className="text-center py-4 text-slate-400 text-sm">Detecting location...</div>
            )}
          </div>
          
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
             <a href="http://192.168.1.1" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700 transition-colors shadow-lg shadow-slate-900/10">
                <Router size={24} className="mb-2 text-cyan-400" />
                <span className="text-xs font-bold">Router Login</span>
             </a>
              <a href="http://192.168.100.1" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700 transition-colors shadow-lg shadow-slate-900/10">
                <Server size={24} className="mb-2 text-emerald-400" />
                <span className="text-xs font-bold">ONU Login</span>
             </a>
          </div>

        </div>
      </main>
    </div>
  );
}