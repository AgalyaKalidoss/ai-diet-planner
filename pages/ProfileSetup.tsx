
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Goal, DietPreference, Gender, UserProfile } from '../types';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';

const ProfileSetup: React.FC = () => {
  const navigate = useNavigate();
  const { user: sessionUser } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: 25,
    gender: Gender.MALE,
    weight: 70,
    height: 175,
    goal: Goal.HEALTHY,
    dietPreference: DietPreference.NON_VEG
  });

  const calculateCalorieTarget = () => {
    let bmr = (10 * formData.weight) + (6.25 * formData.height) - (5 * formData.age);
    bmr += formData.gender === Gender.MALE ? 5 : -161;
    let tdee = bmr * 1.375;
    if (formData.goal === Goal.LOSS) tdee -= 500;
    if (formData.goal === Goal.GAIN) tdee += 500;
    return Math.round(tdee);
  };

  const calculateBMI = () => {
    const heightInMeters = formData.height / 100;
    return formData.weight / (heightInMeters * heightInMeters);
  };

  const handleComplete = async () => {
    if (!sessionUser) return;
    const profile: UserProfile = {
      uid: sessionUser.uid,
      name: sessionUser.name,
      email: sessionUser.email,
      ...formData,
      bmi: calculateBMI(),
      dailyCalorieTarget: calculateCalorieTarget(),
      waterTarget: Math.round(formData.weight * 35),
      createdAt: new Date().toISOString()
    };
    await db.saveUserProfile(profile);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
      <div className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-3xl p-10 shadow-xl border border-slate-100 dark:border-slate-700">
        <div className="mb-8">
          <div className="flex gap-2 mb-4">
            {[1, 2, 3].map(s => (
              <div key={s} className={`h-2 flex-1 rounded-full ${s <= step ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-700'}`}></div>
            ))}
          </div>
          <h2 className="text-3xl font-black dark:text-white leading-tight">Personalizing Your Experience</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">This information helps us calculate precise nutritional targets.</p>
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Age</label>
                  <input 
                    type="number" 
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: Number(e.target.value)})}
                    className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Gender</label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value as Gender})}
                    className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option value={Gender.MALE}>Male</option>
                    <option value={Gender.FEMALE}>Female</option>
                    <option value={Gender.OTHER}>Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Weight (kg)</label>
                  <input 
                    type="number" 
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: Number(e.target.value)})}
                    className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Height (cm)</label>
                  <input 
                    type="number" 
                    value={formData.height}
                    onChange={(e) => setFormData({...formData, height: Number(e.target.value)})}
                    className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="space-y-1">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">What is your primary goal?</label>
                <div className="grid grid-cols-1 gap-3">
                  {/* Casting Object.values(Goal) to string[] to resolve Key and ReactNode typing issues */}
                  {(Object.values(Goal) as string[]).map(g => (
                    <button 
                      key={g}
                      onClick={() => setFormData({...formData, goal: g as Goal})}
                      className={`px-6 py-4 rounded-2xl border-2 text-left font-bold transition-all ${
                        formData.goal === g 
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 shadow-lg shadow-emerald-100/50 dark:shadow-none' 
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 group">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Diet Preference</label>
                <select 
                  value={formData.dietPreference}
                  onChange={(e) => setFormData({...formData, dietPreference: e.target.value as DietPreference})}
                  className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                >
                  <option value={DietPreference.VEG}>Vegetarian</option>
                  <option value={DietPreference.NON_VEG}>Non-Vegetarian</option>
                  <option value={DietPreference.VEGAN}>Vegan</option>
                </select>
              </div>
            </div>
          )}

          <div className="pt-10 flex gap-4">
            {step > 1 && (
              <button 
                onClick={() => setStep(step - 1)}
                className="flex-1 py-4 px-6 border border-slate-200 dark:border-slate-700 rounded-2xl font-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                Go Back
              </button>
            )}
            <button 
              onClick={() => step < 3 ? setStep(step + 1) : handleComplete()}
              className="flex-[2] py-4 px-6 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 shadow-xl shadow-emerald-200 dark:shadow-none transition-all active:scale-95"
            >
              {step === 3 ? 'Generate My Plan' : 'Next Step'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;
