"use client";

import { useState, useRef, useEffect } from "react";
import { ShieldAlert, Zap, BarChart3, Globe, TerminalSquare, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

export default function Home() {
  const [query, setQuery] = useState(""); 
  const [isChatActive, setIsChatActive] = useState(false); 
  const [isAnalyzing, setIsAnalyzing] = useState(false); 
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAnalyzing]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!query.trim()) return; 

    setIsChatActive(true);
    setIsAnalyzing(true);

    const currentQuery = query;
    setMessages((prev) => [...prev, { role: "user", content: currentQuery }]);
    setQuery("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentQuery }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "oracle", content: data.reply },
        ]);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "oracle", content: "⚠️ System Offline. Unable to reach Oracle servers." },
      ]);
    } finally {
      setIsAnalyzing(false); 
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 flex flex-col">
      
      {/* NAVIGATION BAR */}
      <nav className="fixed top-0 w-full border-b border-white/10 bg-[#050505]/80 backdrop-blur-md z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
  <Zap className="text-cyan-400 fill-cyan-400/20" size={24} />
  <span className="text-xl font-bold tracking-widest text-white italic">ORACLE</span>
  <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-cyan-500 text-black ml-1">PRO</span>
</div>
          <div className="flex gap-4">
            <button className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Log In</button>
            <button className="text-sm font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/50 px-4 py-2 rounded-lg hover:bg-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all">
              Connect Wallet
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="pt-24 pb-40 px-6 max-w-4xl mx-auto w-full flex-1 flex flex-col">
        
        {!isChatActive ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center mt-12"
          >
            {/* HERO SECTION */}
            <div className="text-center space-y-6 mb-12 w-full">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300 mb-4 shadow-[0_0_10px_rgba(255,255,255,0.05)]">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                System Status: Online
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-linear-to-b from-white to-gray-500 bg-clip-text text-transparent">
                Find Your <span className="bg-linear-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent drop-shadow-lg">Edge</span> in the Market
              </h1>
              
              <p className="text-gray-400 max-w-xl mx-auto text-lg leading-relaxed">
                We cross-reference real-time breaking news with price action to help you spot high-probability trade setups across Crypto, Forex, and Stocks.
              </p>
            </div>

            {/* ANALYSIS FEATURES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-12">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-cyan-500/30 transition-all hover:shadow-[0_0_30px_rgba(34,211,238,0.1)] hover:-translate-y-1">
                <Globe className="text-purple-400 mb-4" size={28} />
                <h3 className="text-lg font-bold mb-2 text-white">Market Sentiment</h3>
                <p className="text-sm text-gray-400 leading-relaxed">Stay ahead of the curve. We track breaking news and social trends to measure true market sentiment before you open a position.</p>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-cyan-500/30 transition-all hover:shadow-[0_0_30px_rgba(34,211,238,0.1)] hover:-translate-y-1">
                <BarChart3 className="text-cyan-400 mb-4" size={28} />
                <h3 className="text-lg font-bold mb-2 text-white">Technical Setups</h3>
                <p className="text-sm text-gray-400 leading-relaxed">Stop guessing on entries. We crunch historical data and key indicators to pinpoint logical entry, take-profit, and stop-loss levels.</p>
              </div>
            </div>
          </motion.div>
        ) : (
          
          /* CHAT INTERFACE */
          <div className="flex flex-col gap-6 w-full mt-4 flex-1">
            {messages.map((msg, index) => (
              <motion.div 
                key={index} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={`p-6 rounded-2xl text-sm leading-relaxed shadow-lg ${
                  msg.role === "user" 
                  ? "bg-white/10 border border-white/20 ml-auto max-w-[80%] text-white" 
                  : "bg-[#0a0a0a] border border-cyan-500/30 mr-auto w-full text-gray-300 shadow-[0_0_20px_rgba(34,211,238,0.05)]"
                }`}
              >
                {/* FIX: We wrapped ReactMarkdown in a styled div instead of styling it directly */}
                <div className="space-y-4 [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6 [&>p]:leading-relaxed [&_strong]:text-cyan-400">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
            
            {isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 text-cyan-400 p-6 rounded-2xl bg-[#0a0a0a] border border-cyan-500/30 mr-auto max-w-sm w-full animate-pulse shadow-[0_0_20px_rgba(34,211,238,0.1)]"
              >
                <Loader2 className="animate-spin" size={20} />
                <span className="text-sm font-medium tracking-wide">Oracle is computing data...</span>
              </motion.div>
            )}
            {/* Invisible div to scroll to */}
            <div ref={messagesEndRef} />
          </div>
        )}

      </main>

      {/* FIXED BOTTOM SEARCH BAR */}
      <div className="fixed bottom-0 w-full bg-linear-to-t from-[#050505] via-[#050505] to-transparent pt-12 pb-8 px-6 z-40">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          
          <form 
            onSubmit={handleAnalyze}
            className="w-full bg-[#0a0a0a] rounded-2xl border border-white/10 p-2 shadow-[0_0_40px_rgba(0,0,0,0.8)] relative group"
          >
            <div className="absolute -inset-0.5 bg-linear-to-r from-cyan-500/30 to-purple-500/30 rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition duration-500 pointer-events-none"></div>
            
            <div className="relative flex items-center bg-[#050505] rounded-xl p-2 border border-white/10">
              <TerminalSquare className="text-cyan-500/50 ml-2" size={20} />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search an asset (e.g., BTC, TSLA) or ask for market sentiment..." 
                className="w-full bg-transparent border-none text-white px-4 py-3 focus:outline-none placeholder-gray-600 text-sm"
              />
              <button 
                type="submit"
                disabled={isAnalyzing || !query.trim()}
                className="bg-white text-black font-bold px-6 py-3 rounded-lg hover:bg-cyan-50 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Analyze
              </button>
            </div>
          </form>

          <div className="mt-4 flex items-center justify-center gap-2 text-gray-500">
            <ShieldAlert size={14} className="text-red-500/50" />
            <p className="text-xs">
              Oracle is for educational purposes, not financial advice. DYOR.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}