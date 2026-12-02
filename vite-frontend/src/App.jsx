import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardContainer from './components/DashboardContainer';
import Auth from './components/Auth';
import LandingPage from './components/LandingPage';
import { supabase } from './supabaseClient';

function App() {
  const [dataPayload, setDataPayload] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Power BI features state
  const [viewMode, setViewMode] = useState('stack'); 
  const [queryHistory, setQueryHistory] = useState([]);
  const [pinnedDashboards, setPinnedDashboards] = useState([]);
  const [currentQuery, setCurrentQuery] = useState('');
  const [conversationContext, setConversationContext] = useState([]);
  const [isPinSaving, setIsPinSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('tab1');
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const isVoiceMutedRef = useRef(isVoiceMuted);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleVoiceMuteChange = (valueOrUpdater) => {
    const nextMuted =
      typeof valueOrUpdater === 'function'
        ? valueOrUpdater(isVoiceMutedRef.current)
        : Boolean(valueOrUpdater);
    isVoiceMutedRef.current = nextMuted;
    if (nextMuted) {
      stopSpeech();
    }
    setIsVoiceMuted(nextMuted);
  };

  const speakInsights = (text) => {
    if (isVoiceMutedRef.current) return;
    if ('speechSynthesis' in window && text) {
      stopSpeech();
      const cleanText = text.replace(/[*#]/g, '').replace(/_/g, ' ');
      const msg = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoices = voices.filter(v => 
          v.name.includes('Microsoft Mark') || 
          v.name.includes('Zira') || 
          v.name.includes('David') ||
          v.name.includes('Google') ||
          v.lang.includes('en-')
      );
      if (preferredVoices.length > 0) {
          msg.voice = preferredVoices[0];
      }
      msg.rate = 1.05;
      window.speechSynthesis.speak(msg);
    }
  };

  const executeQuery = async (queryText) => {
    if (!queryText.trim() || isLoading) return;
    
    setIsLoading(true);
    setError(null);
    setDataPayload(null);
    
    try {
      const response = await axios.post(`${backendUrl}/chat`, {
        query: queryText,
        user_id: session?.user?.id || null,
        history: conversationContext,
      });
      const currentData = response.data;
      
      setCurrentQuery(queryText);
      setConversationContext((prev) => [
        ...prev.slice(-2),
        { query: queryText, sql_query: currentData.sql_query },
      ]);
      setQueryHistory((prev) => {
        const nextEntry = {
          id: currentData.history_id ?? Date.now(),
          text: queryText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          payload: currentData,
        };
        return [nextEntry, ...prev.filter((item) => item.id !== nextEntry.id)].slice(0, 25);
      });
      
      setDataPayload(currentData);
      if (currentData.insights) {
          speakInsights(currentData.insights);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "An error occurred while fetching data.");
    } finally {
      setIsLoading(false);
    }
  };

  const restoreSnapshot = (item) => {
    if (!item || isLoading) return;
    if (item.payload) {
      stopSpeech();
      setError(null);
      setCurrentQuery(item.text);
      setDataPayload(item.payload);
      setConversationContext([
        { query: item.text, sql_query: item.payload.sql_query || null },
      ]);
      if (item.payload.insights) {
        speakInsights(item.payload.insights);
      }
    } else {
      executeQuery(item.text);
    }
  };

  const matchedPinned = dataPayload
    ? pinnedDashboards.find(
        (item) =>
          item.text === currentQuery &&
          item.payload?.sql_query === dataPayload.sql_query
      )
    : null;

  const togglePinCurrent = async () => {
    const userId = session?.user?.id;
    if (!userId || !dataPayload || isPinSaving) return;

    setIsPinSaving(true);
    try {
      if (matchedPinned) {
        await axios.delete(`${backendUrl}/pinned/${userId}/${matchedPinned.id}`);
        setPinnedDashboards((prev) => prev.filter((item) => item.id !== matchedPinned.id));
      } else {
        const title = currentQuery || dataPayload.kpis?.join(', ') || 'Pinned Report';
        const response = await axios.post(`${backendUrl}/pinned`, {
          user_id: userId,
          title,
          query_text: currentQuery || title,
          payload: dataPayload,
        });
        setPinnedDashboards((prev) => [response.data, ...prev]);
      }
    } catch (err) {
      console.error('Failed to update pinned dashboard', err);
      setError('Failed to save pinned dashboard.');
    } finally {
      setIsPinSaving(false);
    }
  };

  const deleteHistoryItem = async (historyId) => {
    const userId = session?.user?.id;
    setQueryHistory((prev) => prev.filter((item) => item.id !== historyId));
    if (!userId) return;
    try {
      await axios.delete(`${backendUrl}/history/${userId}/${historyId}`);
    } catch (err) {
      console.error('Failed to delete history item', err);
    }
  };

  const clearHistory = async () => {
    const userId = session?.user?.id;
    setQueryHistory([]);
    if (!userId) return;
    try {
      await axios.delete(`${backendUrl}/history/${userId}`);
    } catch (err) {
      console.error('Failed to clear history', err);
    }
  };

  const deletePinnedItem = async (pinnedId) => {
    const userId = session?.user?.id;
    setPinnedDashboards((prev) => prev.filter((item) => item.id !== pinnedId));
    if (!userId) return;
    try {
      await axios.delete(`${backendUrl}/pinned/${userId}/${pinnedId}`);
    } catch (err) {
      console.error('Failed to delete pinned dashboard', err);
    }
  };

  const resetUserWorkspace = useCallback(() => {
    stopSpeech();
    setQueryHistory([]);
    setPinnedDashboards([]);
    setConversationContext([]);
    setCurrentQuery('');
    setDataPayload(null);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsInitializing(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        resetUserWorkspace();
      }
    });

    return () => subscription.unsubscribe();
  }, [resetUserWorkspace]);

  useEffect(() => {
    isVoiceMutedRef.current = isVoiceMuted;
    if (isVoiceMuted) {
      stopSpeech();
    }
  }, [isVoiceMuted]);

  useEffect(() => {
    if (!session) {
      stopSpeech();
      return;
    }

    const userId = session.user?.id;
    if (!userId) return;

    let cancelled = false;
    Promise.allSettled([
      axios.get(`${backendUrl}/history/${userId}`),
      axios.get(`${backendUrl}/pinned/${userId}`),
    ]).then(([historyRes, pinnedRes]) => {
      if (cancelled) return;
      if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value.data)) {
        setQueryHistory(historyRes.value.data);
      }
      if (pinnedRes.status === 'fulfilled' && Array.isArray(pinnedRes.value.data)) {
        setPinnedDashboards(pinnedRes.value.data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [session, backendUrl]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  if (isInitializing) {
    return (
      <div className="h-screen w-full bg-[#020617] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
          <p className="text-indigo-400 text-xs font-black tracking-widest uppercase">Initializing Systems...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        <Route 
          path="/auth" 
          element={!session ? <Auth /> : <Navigate to="/dashboard" replace />} 
        />
        
        <Route 
          path="/dashboard" 
          element={
            session ? (
              <DashboardContainer 
                dataPayload={dataPayload}
                isLoading={isLoading}
                error={error}
                viewMode={viewMode}
                setViewMode={setViewMode}
                queryHistory={queryHistory}
                pinnedDashboards={pinnedDashboards}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isVoiceMuted={isVoiceMuted}
                setIsVoiceMuted={handleVoiceMuteChange}
                executeQuery={executeQuery}
                onSelectSavedItem={restoreSnapshot}
                onDeleteHistory={deleteHistoryItem}
                onClearHistory={clearHistory}
                onDeletePinned={deletePinnedItem}
                onTogglePin={togglePinCurrent}
                isPinned={Boolean(matchedPinned)}
                isPinSaving={isPinSaving}
                signOut={() => {
                  resetUserWorkspace();
                  return supabase.auth.signOut();
                }}
              />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
