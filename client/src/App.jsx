import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Copy, 
  RotateCw, 
  ChevronRight, 
  Check,
  TrendingUp,
  Image as ImageIcon,
  Wand2,
  Maximize2,
  Minimize2,
  RefreshCw
} from "lucide-react";

export default function App() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [audience, setAudience] = useState("general");
  const [length, setLength] = useState("medium");
  const [provider, setProvider] = useState("gemini");
  
  // Series Mode State
  const [isSeriesMode, setIsSeriesMode] = useState(false);
  const [seriesTitle, setSeriesTitle] = useState("");
  const [totalDays, setTotalDays] = useState(5);
  const [currentDay, setCurrentDay] = useState(1);
  const [activeSeriesId, setActiveSeriesId] = useState(null);
  
  // Output State
  const [draft, setDraft] = useState(null);
  const [imagePrompt, setImagePrompt] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Trends
  const [trends, setTrends] = useState([]);
  const [isRefreshingTrends, setIsRefreshingTrends] = useState(false);

  const fetchTrends = () => {
    setIsRefreshingTrends(true);
    fetch(`/api/trends?provider=${provider}`)
      .then(res => res.json())
      .then(data => data.trends && setTrends(data.trends))
      .catch(console.error)
      .finally(() => setIsRefreshingTrends(false));
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  const handleGenerate = async () => {
    setIsLoading(true);
    setDraft(null);
    setImagePrompt(null);
    
    try {
      if (!isSeriesMode) {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rawInput: topic,
            options: { tone, audience, length, provider }
          })
        });
        const data = await res.json();
        if (data.draft) {
          setDraft(data.draft.post_text);
          setImagePrompt(data.draft.image_prompt);
        }
      } else {
        let sId = activeSeriesId;
        if (!sId || currentDay === 1) {
          const sRes = await fetch("/api/series", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              title: seriesTitle || topic, 
              totalDays: Number(totalDays),
              options: { provider }
            })
          });
          const sData = await sRes.json();
          sId = sData.series.id;
          setActiveSeriesId(sId);
        }
        
        const dRes = await fetch(`/api/series/${sId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentDay: Number(currentDay),
            options: { tone, audience, length, provider }
          })
        });
        const dData = await dRes.json();
        if (dData.draft) {
          setDraft(dData.draft.post_text);
          setImagePrompt(dData.draft.image_prompt);
        }
      }
    } catch (err) {
      console.error(err);
      alert("Error generating post");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (draft) {
      navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNextDay = () => {
    if (currentDay < totalDays) {
      setCurrentDay(prev => prev + 1);
      setTimeout(() => handleGenerate(), 100);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto overflow-hidden">
      
      {/* App Shell Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* LEFT PANEL: Inputs (Scrollable independently) */}
        <div className="lg:col-span-5 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2 pb-6">
          
          <header className="mb-2 shrink-0">
            <div className="inline-flex items-center justify-center p-2 rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-neon mb-4 backdrop-blur-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-heading font-bold text-white tracking-tight">Content Engine</h1>
            <p className="text-gray-400 mt-2 font-body text-sm">Local-first, AI-powered personal brand intelligence.</p>
          </header>

          {/* Primary Input Section */}
          <section className="glass-panel p-5 flex flex-col gap-5 relative overflow-hidden shrink-0">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            
            <div className="flex flex-col gap-2 relative z-10">
              <label className="text-sm font-semibold text-gray-300">Topic or Idea</label>
              <textarea 
                className="glass-input min-h-[100px] resize-y custom-scrollbar"
                placeholder="What are you thinking about today?"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
              
              {/* Trending Topics Array */}
              {!topic && (
                <div className="flex flex-wrap items-center gap-2 mt-1 min-h-[28px]">
                  <span className="text-xs text-primary flex items-center gap-1 font-medium">
                    <TrendingUp size={12}/> Trending:
                  </span>
                  
                  {trends.length > 0 ? (
                    trends.slice(0, 3).map((t, i) => (
                      <button 
                        key={i} 
                        onClick={() => setTopic(t)} 
                        className="text-[10px] font-medium bg-primary/5 hover:bg-primary/20 text-primary border border-primary/20 px-2.5 py-1 rounded-full transition-all whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px] shadow-sm active:scale-95"
                      >
                        {t}
                      </button>
                    ))
                  ) : (
                    <span className="text-[10px] text-gray-500 italic">Thinking...</span>
                  )}
                  
                  <button 
                    onClick={fetchTrends} 
                    disabled={isRefreshingTrends}
                    className="p-1 rounded-md border border-transparent hover:bg-white/5 hover:border-white/10 text-gray-400 hover:text-white transition-all outline-none active:scale-95 focus-visible:ring-2 focus-visible:ring-primary/50"
                    title="Refresh Topics"
                  >
                    <RefreshCw size={14} className={isRefreshingTrends ? "animate-spin text-primary" : ""} />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-300">Tone</label>
                <div className="relative">
                  <select className="glass-input w-full cursor-pointer appearance-none bg-surface-highlight/40" value={tone} onChange={(e) => setTone(e.target.value)}>
                    <option value="professional">Professional</option>
                    <option value="storytelling">Storytelling</option>
                    <option value="viral">Viral / Edgy</option>
                    <option value="educational">Educational</option>
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-300">Audience</label>
                <div className="relative">
                  <select className="glass-input w-full cursor-pointer appearance-none bg-surface-highlight/40" value={audience} onChange={(e) => setAudience(e.target.value)}>
                    <option value="general">General</option>
                    <option value="developers">Developers</option>
                    <option value="founders">Founders</option>
                    <option value="recruiters">Recruiters</option>
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="flex flex-col gap-1.5 relative z-10">
                <label className="text-sm font-semibold text-gray-300">Length</label>
                <div className="flex rounded-xl overflow-hidden border border-white/5 bg-surface-highlight/40 p-1">
                  {['short', 'medium', 'long'].map(len => (
                    <button 
                      key={len}
                      onClick={() => setLength(len)}
                      className={`flex-1 capitalize text-sm py-1.5 rounded-lg font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 
                        ${length === len 
                          ? 'bg-primary text-white shadow-sm' 
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-300">Model</label>
                <div className="relative">
                  <select className="glass-input w-full cursor-pointer appearance-none bg-surface-highlight/40" value={provider} onChange={(e) => setProvider(e.target.value)}>
                    <option value="gemini">Google Gemini</option>
                    <option value="ollama">Ollama (phi3:mini)</option>
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

          </section>

          {/* Series Mode Section */}
          <section className={`glass-panel p-5 flex flex-col gap-4 shrink-0 transition-all duration-300 border ${isSeriesMode ? 'border-secondary/30 bg-surface-highlight/10' : 'border-white/5'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-heading font-semibold text-gray-100 flex items-center gap-2">
                  Series Mode
                  {isSeriesMode && <span className="bg-secondary/15 border border-secondary/30 text-secondary text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wide font-bold">Active</span>}
                </h3>
                <p className="text-xs text-gray-400 mt-1">Generate connected posts (Day X of N)</p>
              </div>
              
              <button 
                onClick={() => setIsSeriesMode(!isSeriesMode)}
                className={`w-11 h-6 rounded-full p-1 transition-colors relative flex items-center outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${isSeriesMode ? 'bg-secondary focus-visible:ring-secondary/50' : 'bg-surface-highlight border border-white/10 focus-visible:ring-white/20'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${isSeriesMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>

            {isSeriesMode && (
              <div className="grid grid-cols-2 gap-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-secondary/90">Series Title</label>
                  <input 
                    type="text"
                    className="glass-input bg-surface-highlight/30 focus:bg-surface-highlight/50 focus:border-secondary/50 focus:ring-secondary/30"
                    placeholder="e.g. Building AI Agents"
                    value={seriesTitle}
                    onChange={(e) => setSeriesTitle(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-400">Total Days</label>
                  <input 
                    type="number" min="2" max="30"
                    className="glass-input bg-surface-highlight/30 px-3 py-1.5"
                    value={totalDays}
                    onChange={(e) => setTotalDays(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-400">Current Day</label>
                  <div className="relative">
                    <select className="glass-input w-full px-3 py-1.5 appearance-none bg-surface-highlight/30 cursor-pointer" value={currentDay} onChange={(e) => setCurrentDay(Number(e.target.value))}>
                      {Array.from({length: totalDays}).map((_, i) => (
                        <option key={i+1} value={i+1}>Day {i+1}</option>
                      ))}
                    </select>
                    <ChevronRight size={14} className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>
            )}
          </section>

          <button 
            onClick={handleGenerate}
            disabled={isLoading || (!topic && !isSeriesMode)}
            className="btn-primary flex items-center justify-center gap-2 shrink-0 py-4 mt-2 border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Wand2 className="w-5 h-5" />
            )}
            <span className="font-semibold tracking-wide">{isLoading ? 'Synthesizing...' : 'Generate Post'}</span>
          </button>

        </div>

        {/* RIGHT PANEL: Output (Fixed height, scrollable interior) */}
        <div className="lg:col-span-7 flex flex-col max-h-[100%]">
          
          <section className="glass-panel p-0 flex flex-col h-full overflow-hidden border border-white/10 shadow-2xl relative bg-surface/90">
            
            {/* Editor Header */}
            <div className="px-5 py-3.5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
              <h2 className="text-xs uppercase font-bold tracking-widest text-gray-400 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'}`}></div>
                Output Preview
              </h2>
              {draft && (
                <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs text-primary font-semibold hover:text-white transition-all bg-primary/10 hover:bg-primary/20 hover:border-primary/40 px-3 py-1.5 rounded-md border border-primary/20 active:scale-95">
                  {copied ? <Check size={14}/> : <Copy size={14}/>}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            {/* Editor Scrollable Body */}
            <div className="p-5 flex-1 overflow-y-auto custom-scrollbar flex flex-col bg-gradient-to-b from-transparent to-black/10">
              {!draft && !isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-8 opacity-40">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-inner">
                    <Sparkles className="w-8 h-8 text-white/40" />
                  </div>
                  <h3 className="text-xl font-heading font-medium text-white mb-2">Awaiting Instructions</h3>
                  <p className="text-sm text-gray-400 max-w-sm leading-relaxed">Configure your post settings on the left and hit Generate to see the magic happen.</p>
                </div>
              ) : isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                   <div className="relative w-16 h-16">
                      <div className="absolute inset-0 rounded-full border-[3px] border-surface-highlight"></div>
                      <div className="absolute inset-0 rounded-full border-[3px] border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
                      <div className="absolute inset-2 bg-primary/10 rounded-full animate-pulse"></div>
                   </div>
                   <p className="text-sm text-primary animate-pulse font-medium tracking-wide">Crafting your narrative...</p>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex flex-col gap-6 min-h-full">
                  <textarea 
                    className="w-full flex-1 min-h-[250px] bg-transparent text-gray-100 font-body text-[15px] leading-[1.7] resize-none focus:outline-none placeholder-gray-600 custom-scrollbar"
                    value={draft || ""}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Your generated post will appear here..."
                    spellCheck="false"
                  />
                  
                  {imagePrompt && (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-surface-highlight/30 to-surface-elevated/20 border border-white/5 flex flex-col gap-3 shadow-inner">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#a78bfa] flex items-center gap-1.5">
                          <ImageIcon size={12}/> AI Image Generation Prompt
                        </h4>
                        <button 
                          onClick={() => { navigator.clipboard.writeText(imagePrompt); }}
                          className="text-[#a78bfa] hover:text-white transition-colors bg-white/5 p-1 rounded hover:bg-white/10"
                          title="Copy prompt"
                        >
                          <Copy size={12}/>
                        </button>
                      </div>
                      
                      <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                        <p className="text-sm text-gray-300 font-body leading-relaxed select-all">
                          {imagePrompt}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Footer */}
            <div className="px-5 py-3.5 border-t border-white/5 bg-white/[0.01] backdrop-blur-xl shrink-0">
              <div className="flex flex-wrap items-center gap-2 lg:gap-3">
                <button 
                  onClick={handleGenerate}
                  disabled={!topic && !isSeriesMode} 
                  className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3 disabled:opacity-50"
                  title="Generate entirely new post"
                >
                  <RotateCw size={14}/> <span className="hidden sm:inline">Regenerate</span>
                </button>
                
                <div className="w-px h-5 bg-white/10 mx-1 hidden sm:block"></div>

                <div className="flex items-center gap-1.5 bg-surface-highlight/20 p-1 rounded-lg border border-white/5">
                  <button className="btn-icon text-xs flex items-center gap-1 hover:text-primary hover:bg-primary/10 hover:border-primary/30 py-1.5 px-2.5 rounded-md" title="Improve phrasing">
                    <Sparkles size={14}/> <span className="hidden lg:inline">Improve</span>
                  </button>
                  <button className="btn-icon text-xs flex items-center gap-1 hover:text-emerald-400 hover:bg-emerald-400/10 hover:border-emerald-400/30 py-1.5 px-2.5 rounded-md" title="Shorten post">
                    <Minimize2 size={14}/> <span className="hidden lg:inline">Shorten</span>
                  </button>
                  <button className="btn-icon text-xs flex items-center gap-1 hover:text-amber-400 hover:bg-amber-400/10 hover:border-amber-400/30 py-1.5 px-2.5 rounded-md" title="Expand on points">
                    <Maximize2 size={14}/> <span className="hidden lg:inline">Expand</span>
                  </button>
                </div>

                <div className="flex-1"></div>

                {isSeriesMode && currentDay < totalDays && draft && (
                  <button 
                    onClick={handleNextDay}
                    className="bg-secondary hover:bg-secondary/90 text-white font-medium py-1.5 px-4 rounded-lg shadow-sm transition-all border border-secondary/50 flex items-center gap-1.5 text-sm active:scale-95 group"
                  >
                    Next: Day {currentDay + 1} 
                    <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform"/>
                  </button>
                )}
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
