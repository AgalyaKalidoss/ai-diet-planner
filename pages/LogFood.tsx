
import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Clock, Info, CheckCircle2, Mic, MicOff, X, Calendar } from 'lucide-react';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Meal, NutritionInfo, DailyIntake } from '../types';

const LogFood: React.FC = () => {
  const { user } = useAuth();
  const [today, setToday] = useState<DailyIntake | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [mealType, setMealType] = useState<Meal['type']>('Breakfast');
  const [foodItem, setFoodItem] = useState('');
  const [cal, setCal] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  const refreshData = async () => {
    if (!user) return;
    const date = new Date().toISOString().split('T')[0];
    const data = await db.getIntake(user.uid, date);
    setToday(data);
  };

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setFoodItem(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  const handleAddMeal = async () => {
    if (!foodItem || !user) return;
    const newItem: NutritionInfo = {
      food: foodItem,
      calories: cal || 0,
      protein: Math.round(cal * 0.1),
      carbs: Math.round(cal * 0.4),
      fat: Math.round(cal * 0.5),
    };

    const meal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      type: mealType,
      items: [newItem],
      timestamp: new Date().toISOString()
    };

    await db.addMeal(user.uid, new Date().toISOString().split('T')[0], meal);
    await refreshData();
    setShowAdd(false);
    setFoodItem('');
    setCal(0);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    await db.deleteMeal(user.uid, new Date().toISOString().split('T')[0], id);
    await refreshData();
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black dark:text-white">Food Diary</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Tracking: {new Date().toLocaleDateString()}</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-xl shadow-emerald-200 dark:shadow-none flex items-center gap-3 font-black transition-all transform active:scale-95"
        >
          {showAdd ? 'Discard' : <><Plus size={20} /> Add Food Entry</>}
        </button>
      </div>

      {showSuccess && (
        <div className="bg-emerald-500 text-white p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 shadow-lg">
          <CheckCircle2 size={20} />
          <span className="font-bold">Meal recorded successfully!</span>
        </div>
      )}

      {showAdd && (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-emerald-500/30 shadow-2xl animate-in zoom-in-95 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-xs font-black uppercase tracking-widest text-slate-400 ml-1">What did you eat?</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    value={foodItem}
                    onChange={(e) => setFoodItem(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
                    placeholder="e.g. Greek Yogurt with Nuts"
                  />
                </div>
                <button 
                  onClick={startVoiceInput}
                  title="Voice Input"
                  className={`p-4 rounded-2xl border transition-all ${
                    isListening 
                    ? 'bg-rose-500 text-white border-rose-500 animate-pulse' 
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                  }`}
                >
                  {isListening ? <MicOff size={24} /> : <Mic size={24} />}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Meal Category</label>
                <select 
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as Meal['type'])}
                  className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none cursor-pointer font-bold"
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snacks</option>
                </select>
              </div>
              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Kcal (approx)</label>
                <input 
                  type="number" 
                  value={cal}
                  onChange={(e) => setCal(Number(e.target.value))}
                  className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold"
                />
              </div>
            </div>
          </div>
          <div className="mt-10 flex justify-end gap-4">
            <button onClick={() => setShowAdd(false)} className="px-6 py-4 font-black text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors uppercase text-xs tracking-widest">Discard</button>
            <button onClick={handleAddMeal} className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-black hover:bg-emerald-600 transition-all shadow-lg active:scale-95">Save Entry</button>
          </div>
        </div>
      )}

      <div className="space-y-6 pb-12">
        {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((type) => {
          const typeMeals = today?.meals.filter(m => m.type === type) || [];
          const totalCal = typeMeals.reduce((acc, m) => acc + m.items.reduce((a, i) => a + i.calories, 0), 0);
          
          return (
            <div key={type} className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="px-8 py-6 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30 border-b border-slate-50 dark:border-slate-700/50">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200/50 dark:shadow-none">
                    <Clock size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-xl dark:text-white uppercase tracking-tighter leading-none">{type}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Guideline: 25-30%</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">{totalCal}</span>
                  <span className="text-[10px] text-slate-400 block font-black uppercase tracking-widest mt-1">total kcal</span>
                </div>
              </div>

              <div className="divide-y divide-slate-50 dark:divide-slate-700/40">
                {typeMeals.length === 0 ? (
                  <div className="p-10 text-center text-slate-400 font-bold italic opacity-50">No items logged yet for {type}</div>
                ) : (
                  typeMeals.map((meal) => (
                    <div key={meal.id} className="p-8 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                      {meal.items.map((item, i) => (
                        <div key={i} className="flex justify-between items-center">
                          <div className="flex items-center gap-6">
                            <div className="relative">
                               <div className="w-4 h-4 rounded-full border-2 border-emerald-500 bg-white dark:bg-slate-800"></div>
                               <div className="absolute top-4 left-1.5 w-[2px] h-full bg-slate-100 dark:bg-slate-700 -z-10 group-last:hidden"></div>
                            </div>
                            <div>
                              <p className="font-black dark:text-slate-200 capitalize text-lg tracking-tight">{item.food}</p>
                              <div className="flex gap-4 text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> P: {item.protein}g</span>
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> C: {item.carbs}g</span>
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div> F: {item.fat}g</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <span className="text-2xl font-black text-slate-800 dark:text-slate-200 tracking-tighter">{item.calories} <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">kcal</span></span>
                            <button 
                              onClick={() => handleDelete(meal.id)}
                              className="text-slate-200 hover:text-rose-500 transition-all p-2 rounded-xl opacity-0 group-hover:opacity-100 bg-slate-50 dark:bg-slate-700"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LogFood;
