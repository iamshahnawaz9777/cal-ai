import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, auth, loginWithGoogle, db, OperationType, handleFirestoreError, User } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile, FoodLog } from './types';
import { Layout } from './components/Layout';
import { Home } from './screens/Home';
import { Scanner } from './screens/Scanner';
import { NutritionDetail } from './screens/NutritionDetail';
import { Onboarding } from './screens/Onboarding';
import { AIChat } from './screens/AIChat';
import { Settings } from './screens/Settings';
import { Analytics } from './screens/Analytics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Flame, LogIn, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'analytics' | 'settings' | 'scanner' | 'chat'>('home');
  const [scanResult, setScanResult] = useState<{ result: Partial<FoodLog>, image: string } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-teal-500/20 animate-bounce">
          <Flame size={32} className="text-white" />
        </div>
        <div className="flex items-center space-x-2 text-teal-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="font-bold uppercase tracking-widest text-xs">Cal AI Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center p-6 space-y-12">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-24 h-24 bg-teal-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-teal-500/30 rotate-12">
            <Flame size={48} className="text-white -rotate-12" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-white">Cal AI</h1>
          <p className="text-gray-400 text-center max-w-xs font-medium">
            The smartest way to track your nutrition using AI.
          </p>
        </div>

        <div className="w-full max-w-sm space-y-4">
          <button
            onClick={loginWithGoogle}
            className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 hover:bg-gray-200 transition-all active:scale-95 shadow-xl"
          >
            <LogIn size={20} />
            <span>Continue with Google</span>
          </button>
          <p className="text-[10px] text-gray-600 text-center uppercase font-bold tracking-widest">
            Secure authentication via Firebase
          </p>
        </div>

        <div className="absolute bottom-12 flex items-center space-x-2 text-gray-700">
          <Sparkles size={16} />
          <span className="text-xs font-bold uppercase tracking-widest">Powered by Gemini AI</span>
        </div>
      </div>
    );
  }

  if (user && !profile) {
    return (
      <ErrorBoundary>
        <Onboarding onComplete={setProfile} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Home profile={profile!} />
            </motion.div>
          )}
          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Analytics profile={profile!} />
            </motion.div>
          )}
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AIChat profile={profile!} />
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Settings profile={profile!} />
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'scanner' && (
          <Scanner 
            profile={profile!}
            onClose={() => setActiveTab('home')} 
            onScanComplete={(result, image) => {
              setScanResult({ result, image });
            }}
          />
        )}

        {scanResult && (
          <NutritionDetail 
            result={scanResult.result} 
            imageBase64={scanResult.image}
            onClose={() => setScanResult(null)}
            onLogComplete={() => {
              setScanResult(null);
              setActiveTab('home');
            }}
          />
        )}
      </Layout>
    </ErrorBoundary>
  );
}
