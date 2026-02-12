
import React, { useState, useEffect } from 'react';
import { User as UserIcon, Target, Sparkles, Loader2, RefreshCcw, Scale, Ruler, Trash2 } from 'lucide-react';
import { db } from '../services/db';
import { geminiService } from '../services/gemini';
import { useAuth } from '../context/AuthContext';
import { UserProfile, Goal, DietPreference } from '../types';

const Profile: React.FC = () => {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [recommendations, setRecommendations] = useState('');
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    weight: 0,
    height: 0,
    goal: Goal.HEALTHY,
    dietPreference: DietPreference.NON_VEG
  });

  useEffect(() => {
    if (authUser) {
      loadProfile();
    }
  }, [authUser]);

  const loadProfile = async () => {
    if (!authUser) return;
    const userData = await db.getUserProfile(authUser.uid);
    setUser(userData);
    if (userData) {
      setEditForm({
        weight: userData.weight,
        height: userData.height,
        goal: userData.goal,
        dietPreference: userData.dietPreference
      });
      fetchRecommendations(userData);
    }
  };

  const fetchRecommendations = async (u: UserProfile) => {
    setIsLoadingRecs(true);
    try {
      const recs = await geminiService.getDietSuggestions(u);
      setRecommendations(recs);
    } catch (e) {
      console.error(e);
      setRecommendations("Could not load recommendations at this time. Please try again.");
    } finally {
      setIsLoadingRecs(false);
    }
  };

  const handleUpdate = async () => {
    if (!authUser) return;
    const updatedUser = await db.updateUserProfile(authUser.uid, editForm);
    if (updatedUser) {
      setUser(updatedUser);
      setIsEditing(false);
      fetchRecommendations(updatedUser);
    }
  };

  const handleReset = async () => {
    if (window.confirm("Are you sure? This will wipe your local session settings.")) {
      await db.clearAll();
      window.location.reload();
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-12">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white dark:bg-slate-800 p-10 rounded-3xl border border-slate-100 dark:border-slate-700 text-center shadow-sm">
            <div className="w-28 h-28 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-black shadow-xl shadow-emerald-200 dark:shadow-none">
              {user.name.charAt(0)}
            </div>
            <h2 className="text-3xl font-black dark:text-white leading-none">{user.name}</h2>
            <p className="text-slate-400 font-medium mt-2">{user.email}</p>
            
            <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-700 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl">
                <span className="block text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Weight</span>
                <span className="text-xl font-black dark:text-white">{user.weight} <span className="text-xs font-medium opacity-50">kg</span></span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl">
                <span className="block text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Height</span>
                <span className="text-xl font-black dark:text-white">{user.height} <span className="text-xs font-medium opacity-50">cm</span></span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2 font-black dark:text-white text-sm uppercase tracking-wider">
                <Target size={18} className="text-emerald-500" /> Goal Profile
              </div>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs font-bold text-emerald-500 hover:underline"
              >
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              {isEditing ? (
                <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase">Weight</label>
                      <input 
                        type="number" 
                        value={editForm.weight}
                        onChange={(e) => setEditForm({...editForm, weight: Number(e.target.value)})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl p-3 text-sm dark:text-white outline-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase">Height</label>
                      <input 
                        type="number" 
                        value={editForm.height}
                        onChange={(e) => setEditForm({...editForm, height: Number(e.target.value)})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl p-3 text-sm dark:text-white outline-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Primary Goal</label>
                    <select 
                      value={editForm.goal}
                      onChange={(e) => setEditForm({...editForm, goal: e.target.value as Goal})}
                      className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl p-3 text-sm dark:text-white outline-none ring-1 ring-slate-200 dark:ring-slate-700"
                    >
                      {/* Casting Object.values(Goal) to string[] for correct Key and Node type inference */}
                      {(Object.values(Goal) as string[]).map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <button 
                    onClick={handleUpdate}
                    className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 dark:shadow-none"
                  >
                    Update My Metrics
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-400">Target Goal</span>
                    <span className="font-black text-emerald-500 uppercase text-xs tracking-widest">{user.goal}</span>
                  </div>
                  <div className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-400">Dietary Style</span>
                    <span className="font-black dark:text-slate-200 uppercase text-xs tracking-widest">{user.dietPreference}</span>
                  </div>
                  <div className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-400">Daily Target</span>
                    <span className="font-black dark:text-slate-200 uppercase text-xs tracking-widest">{user.dailyCalorieTarget} kcal</span>
                  </div>
                  <div className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-400">Hydration Goal</span>
                    <span className="font-black dark:text-slate-200 uppercase text-xs tracking-widest">{user.waterTarget} ml</span>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
                    <button 
                      onClick={handleReset}
                      className="w-full flex items-center justify-center gap-2 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                    >
                      <Trash2 size={14} /> Clear Session
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-8">
          <div className="bg-emerald-500 text-white p-10 rounded-[2.5rem] shadow-xl shadow-emerald-100 dark:shadow-none relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
              <Sparkles size={120} />
            </div>
            <div className="relative z-10">
              <div className="bg-white/20 backdrop-blur-md w-fit px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">AI Nutritionist Engine</div>
              <h2 className="text-4xl font-black mb-3 leading-tight">Your Intelligent Diet Strategy</h2>
              <p className="text-emerald-50 opacity-90 max-w-lg font-medium">Customized specifically for your profile: <b>{user.age}yr {user.gender}</b> at <b>{user.weight}kg</b> aiming for <b>{user.goal}</b>.</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm min-h-[500px] relative">
            <button 
              onClick={() => fetchRecommendations(user)}
              className="absolute top-10 right-10 p-2.5 text-slate-300 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-full transition-all"
              title="Refresh Plan"
            >
              <RefreshCcw size={20} className={isLoadingRecs ? 'animate-spin' : ''} />
            </button>
            
            {isLoadingRecs ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-6 text-slate-400">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-emerald-100 dark:border-emerald-900/30 rounded-full animate-pulse"></div>
                  <Loader2 size={32} className="animate-spin text-emerald-500 absolute inset-0 m-auto" />
                </div>
                <p className="font-bold text-lg animate-pulse">Analyzing metabolic requirements...</p>
              </div>
            ) : (
              <div className="prose dark:prose-invert max-w-none">
                <div className="flex items-center gap-3 text-2xl font-black mb-10 dark:text-white border-b border-slate-50 dark:border-slate-700/50 pb-6 uppercase tracking-tight">
                   The Nutrition Roadmap
                </div>
                <div className="text-slate-600 dark:text-slate-400 leading-relaxed space-y-6 text-lg font-medium whitespace-pre-wrap">
                  {recommendations}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
