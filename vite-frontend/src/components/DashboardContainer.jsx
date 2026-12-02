import React, { useState } from 'react';
import ChatInput from './ChatInput';
import Dashboard from './Dashboard';
import { LayoutGrid, List, RotateCcw, Activity, Loader2, Volume2, VolumeX, LogOut, Pin, Trash2 } from 'lucide-react';

const DashboardContainer = ({ 
  dataPayload, 
  isLoading, 
  error, 
  viewMode, 
  setViewMode, 
  queryHistory, 
  pinnedDashboards = [],
  activeTab, 
  setActiveTab, 
  isVoiceMuted, 
  setIsVoiceMuted, 
  executeQuery,
  onSelectSavedItem,
  onDeleteHistory,
  onClearHistory,
  onDeletePinned,
  onTogglePin,
  isPinned = false,
  isPinSaving = false,
  signOut 
}) => {
  const [sidebarTab, setSidebarTab] = useState('recents');
  const activeItems = sidebarTab === 'pinned' ? pinnedDashboards : queryHistory;
  return (
    <div className="flex h-screen bg-[#020617] text-slate-50 overflow-hidden font-sans selection:bg-indigo-500/30 p-4 lg:p-6 gap-4 lg:gap-6 relative">
        
       {/* Ambient Glowing Background Orbs */}
       <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" style={{backgroundSize: '120px'}}></div>
       <div className="fixed -top-32 -left-32 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,_rgba(67,56,202,0.15)_0%,_transparent_70%)] pointer-events-none z-0"></div>
       <div className="fixed bottom-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,_rgba(8,145,178,0.1)_0%,_transparent_70%)] pointer-events-none z-0"></div>
       <div className="fixed inset-0 bg-gradient-to-b from-transparent to-[#020617]/90 pointer-events-none z-0"></div>

      {/* Left Sidebar */}
      <div className="w-[320px] lg:w-[340px] bg-[#0F172A]/95 border border-white/10 rounded-[2rem] p-6 flex flex-col z-10 shadow-lg">
        <div className="mb-8 mt-2 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 to-cyan-300 tracking-tighter flex items-center gap-3">
                Vision BI <Activity size={28} className="text-cyan-400" />
              </h1>
              <p className="text-[10px] text-indigo-400/80 mt-2 uppercase tracking-[0.3em] font-bold">WELCOME BACK</p>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto mb-6 custom-scrollbar pr-2 flex flex-col gap-4">
          {(error || isLoading) && (
              <div className={`p-4 rounded-2xl border ${error ? 'bg-red-950/40 border-red-900/50' : 'bg-indigo-950/40 border-indigo-900/30'} transition-all`}>
                  {error && <p className="text-red-400 text-sm font-medium">{error}</p>}
                  {isLoading && (
                    <div className="flex flex-col items-center py-4">
                        <Loader2 className="animate-spin text-indigo-500 mb-3" size={28} />
                        <p className="text-indigo-300 text-sm font-medium animate-pulse">Running advanced heuristics...</p>
                    </div>
                  )}
              </div>
          )}

          <div className="mt-4">
             <div className="flex items-center justify-between gap-2 mb-3">
               <div className="flex items-center bg-black/40 p-1 rounded-full border border-white/10 gap-1">
                 <button
                   type="button"
                   onClick={() => setSidebarTab('recents')}
                   className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 transition-all ${sidebarTab === 'recents' ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/40' : 'text-slate-500 hover:text-slate-300'}`}
                 >
                   <RotateCcw size={12} /> RECENTS ({queryHistory.length})
                 </button>
                 <button
                   type="button"
                   onClick={() => setSidebarTab('pinned')}
                   className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 transition-all ${sidebarTab === 'pinned' ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/40' : 'text-slate-500 hover:text-slate-300'}`}
                 >
                   <Pin size={12} /> PINNED ({pinnedDashboards.length})
                 </button>
               </div>
               {sidebarTab === 'recents' && queryHistory.length > 0 && onClearHistory && (
                 <button
                   type="button"
                   onClick={onClearHistory}
                   className="text-[10px] uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors font-bold"
                   title="Clear history"
                 >
                   Clear
                 </button>
               )}
             </div>
             {activeItems.length === 0 ? (
                 <div className="p-5 border border-dashed border-slate-800 rounded-2xl text-center text-slate-600">
                    <p className="text-xs">
                      {sidebarTab === 'pinned'
                        ? 'No pinned dashboards yet. Pin any report from its header.'
                        : 'No recent queries.'}
                    </p>
                 </div>
             ) : (
                 <div className="flex flex-col gap-2">
                    {activeItems.map((item) => (
                        <div
                            key={item.id}
                            className="relative group"
                        >
                          <button
                              type="button"
                              onClick={() => (onSelectSavedItem ? onSelectSavedItem(item) : executeQuery(item.text))}
                              disabled={isLoading}
                              className="w-full text-left p-3 pr-9 rounded-xl bg-slate-800/40 border border-transparent hover:border-slate-600/50 hover:bg-slate-800 transition-all flex flex-col gap-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                              <span className="text-xs text-slate-300 group-hover:text-indigo-300 line-clamp-2 leading-relaxed">
                                {sidebarTab === 'pinned' ? (item.title || item.text) : `"${item.text}"`}
                              </span>
                              <span className="text-[10px] text-slate-600 font-mono">{item.time}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (sidebarTab === 'pinned') {
                                onDeletePinned?.(item.id);
                              } else {
                                onDeleteHistory?.(item.id);
                              }
                            }}
                            className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                            title={sidebarTab === 'pinned' ? 'Unpin dashboard' : 'Remove from history'}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                    ))}
                 </div>
             )}
          </div>
        </div>

        <ChatInput 
          onSend={executeQuery} 
          isSending={isLoading} 
        />
      </div>

      {/* Right Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden z-10 rounded-[2rem] bg-[#020617]/95 border border-white/10 shadow-lg">
        
        <header className="relative z-20 h-24 border-b border-white/5 bg-transparent px-8 flex justify-between items-center">
             <div className="flex items-center gap-4">
                <span className="text-[10px] font-bold tracking-[0.2em] text-indigo-400/70 uppercase">Uplink / <span className="text-white">Core Matrix</span></span>
                <button 
                  onClick={() => setIsVoiceMuted(!isVoiceMuted)}
                  className={`p-2 rounded-full border transition-all flex items-center justify-center ${isVoiceMuted ? 'bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30' : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/30'}`}
                  title={isVoiceMuted ? "Unmute Voice" : "Mute Voice"}
                >
                  {isVoiceMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
                <div className="w-px h-4 bg-white/20 mx-1"></div>
                <button 
                  onClick={signOut}
                  className={`px-4 py-2 rounded-full border bg-slate-800/40 text-slate-400 border-slate-700/50 hover:bg-red-900/40 hover:text-red-400 hover:border-red-800/50 transition-all flex items-center justify-center gap-2 group`}
                  title="Sever Connection (Log Out)"
                >
                  <span className="text-[10px] font-black tracking-widest hidden lg:block">EXIT</span>
                  <LogOut size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
             </div>
             
             <div className="flex items-center bg-black/60 p-1.5 rounded-full border border-white/10 gap-2 mx-4 flex-1 justify-center max-w-lg shadow-md">
                 {['tab1', 'tab2', 'tab3'].map(tab => (
                     <button
                         key={tab}
                         onClick={() => setActiveTab(tab)}
                         className={`px-8 py-2.5 rounded-full text-[11px] font-black tracking-widest uppercase transition-all duration-300 flex-1 ${activeTab === tab ? 'bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.6)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                     >
                         {tab === 'tab1' ? 'INSIGHT 1' : tab === 'tab2' ? 'INSIGHT 2' : 'INSIGHT 3'}
                     </button>
                 ))}
             </div>

             <div className="flex items-center bg-black/60 p-1.5 rounded-full border border-white/10 shadow-inner">
                 <button 
                     onClick={() => setViewMode('stack')} 
                     className={`p-2.5 rounded-full flex items-center gap-2 transition-all ${viewMode === 'stack' ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.6)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                     title="Sequential View"
                 >
                     <List size={16} strokeWidth={3}/>
                 </button>
                 <button 
                     onClick={() => setViewMode('grid')} 
                     className={`p-2.5 rounded-full flex items-center gap-2 transition-all ${viewMode === 'grid' ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.6)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                     title="Power BI Grid View"
                 >
                     <LayoutGrid size={16} strokeWidth={3}/>
                 </button>
             </div>
        </header>

        <main className="flex-1 overflow-y-auto px-8 py-8 relative z-10 custom-scrollbar">
          {dataPayload && !isLoading ? (
            <Dashboard
              payload={dataPayload}
              viewMode={viewMode}
              activeTab={activeTab}
              onFollowUp={executeQuery}
              onTogglePin={onTogglePin}
              isPinned={isPinned}
              isPinSaving={isPinSaving}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-80 animate-in fade-in duration-700">
               <div className="relative mb-8">
                   <div className="absolute inset-0 bg-indigo-500/10 rounded-full opacity-50"></div>
                   <Activity size={80} className="text-indigo-400/50 relative z-10" strokeWidth={1}/>
               </div>
               <h2 className="text-3xl font-light tracking-tight text-slate-300 mb-4">Awaiting Data Context</h2>
               <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
                   Interact with the conversational assistant on the left to extract metrics, draw visual correlations, and generate complex views instantly.
               </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardContainer;
