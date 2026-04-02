import React, { useState } from 'react';
import { User, Target, Droplet, Globe, Bell, Moon, LogOut, Trash2, ChevronRight, Shield, Info, Key, Check, Save } from 'lucide-react';
import { auth, logout, db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

interface SettingsProps {
  profile: UserProfile;
}

const SettingRow = ({ icon: Icon, label, value, color = "text-gray-400", onClick, danger }: any) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center justify-between p-4 bg-[#1F2937] hover:bg-gray-800 transition-colors border-b border-gray-800 last:border-0",
      danger && "text-red-500"
    )}
  >
    <div className="flex items-center space-x-4">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-gray-900", color)}>
        <Icon size={20} />
      </div>
      <div className="text-left">
        <div className="font-bold text-sm">{label}</div>
        {value && <div className="text-xs text-gray-500 font-medium">{value}</div>}
      </div>
    </div>
    <ChevronRight size={18} className="text-gray-600" />
  </button>
);

const SectionHeader = ({ label }: { label: string }) => (
  <div className="px-4 py-3 text-[10px] font-extrabold text-teal-500 uppercase tracking-[0.2em]">
    {label}
  </div>
);

export const Settings = ({ profile }: SettingsProps) => {
  const [apiKey, setApiKey] = useState(profile.user_api_key || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveApiKey = async () => {
    if (!auth.currentUser) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        user_api_key: apiKey
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-[#0D1117] pb-24">
      {/* Header */}
      <div className="p-8 flex flex-col items-center space-y-4 bg-gradient-to-b from-[#1F2937] to-[#0D1117]">
        <div className="w-24 h-24 bg-gray-800 rounded-3xl border-4 border-teal-600/20 overflow-hidden shadow-2xl">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} alt="avatar" className="w-full h-full object-cover" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold">{profile.name}</h1>
          <p className="text-gray-500 text-sm font-medium">{auth.currentUser?.email}</p>
        </div>
        <div className="bg-teal-600/10 px-4 py-1.5 rounded-full border border-teal-500/20">
          <span className="text-teal-500 text-xs font-bold uppercase tracking-widest">Premium Member</span>
        </div>
      </div>

      {/* Settings Groups */}
      <div className="space-y-6">
        <section>
          <SectionHeader label="AI Configuration" />
          <div className="mx-4 bg-[#1F2937] rounded-2xl p-4 border border-gray-800 shadow-xl space-y-4">
            <div className="flex items-center space-x-3 text-teal-500">
              <Key size={20} />
              <span className="text-sm font-bold">OpenRouter API Key</span>
            </div>
            <p className="text-xs text-gray-500">
              Paste your own API key here to use your own credits. If empty, the app will use the default system key.
            </p>
            <div className="flex space-x-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-or-v1-..."
                className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm focus:border-teal-500 outline-none transition-colors"
              />
              <button
                onClick={handleSaveApiKey}
                disabled={isSaving}
                className={cn(
                  "px-4 rounded-xl font-bold transition-all flex items-center justify-center",
                  saveSuccess ? "bg-green-600 text-white" : "bg-teal-600 text-white hover:bg-teal-700"
                )}
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : saveSuccess ? (
                  <Check size={20} />
                ) : (
                  <Save size={20} />
                )}
              </button>
            </div>
          </div>
        </section>

        <section>
          <SectionHeader label="Profile & Goals" />
          <div className="rounded-2xl overflow-hidden mx-4 border border-gray-800 shadow-xl">
            <SettingRow icon={User} label="Personal Info" value={`${profile.age} years, ${profile.height_cm}cm, ${profile.weight_kg}kg`} color="text-blue-500" />
            <SettingRow icon={Target} label="Nutrition Goals" value={`${profile.daily_calorie_goal} kcal / day`} color="text-orange-500" />
            <SettingRow icon={Droplet} label="Water Goal" value={`${profile.water_goal_ml} ml / day`} color="text-blue-400" />
          </div>
        </section>

        <section>
          <SectionHeader label="Preferences" />
          <div className="rounded-2xl overflow-hidden mx-4 border border-gray-800 shadow-xl">
            <SettingRow icon={Globe} label="Units" value={profile.unit_system === 'metric' ? "Metric (kg, cm)" : "Imperial (lb, in)"} color="text-purple-500" />
            <SettingRow icon={Bell} label="Reminders" value="Breakfast, Lunch, Dinner" color="text-yellow-500" />
            <SettingRow icon={Moon} label="Appearance" value="Dark Mode" color="text-indigo-500" />
          </div>
        </section>

        <section>
          <SectionHeader label="Security & Data" />
          <div className="rounded-2xl overflow-hidden mx-4 border border-gray-800 shadow-xl">
            <SettingRow icon={Shield} label="Privacy Policy" color="text-green-500" />
            <SettingRow icon={Info} label="About Cal AI" value="v1.0.0" color="text-gray-400" />
            <SettingRow icon={Trash2} label="Delete All Data" danger color="text-red-500" />
          </div>
        </section>

        <div className="px-4 pt-4">
          <button 
            onClick={logout}
            className="w-full py-4 bg-gray-900 hover:bg-red-500/10 text-red-500 rounded-2xl font-bold border border-red-500/20 transition-all flex items-center justify-center space-x-2"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
