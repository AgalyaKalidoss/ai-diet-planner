
import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, Plus, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { geminiService } from '../services/gemini';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { NutritionInfo, Meal } from '../types';

const Vision: React.FC = () => {
  const { user } = useAuth();
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<NutritionInfo[]>([]);
  const [mealType, setMealType] = useState<Meal['type']>('Lunch');
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    setResults([]);
    try {
      const data = await geminiService.analyzeFoodImage(base64);
      setResults(data);
    } catch (err) {
      console.error("AI Vision Error:", err);
      alert("Failed to analyze image. Please try a clearer photo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddToDiary = async () => {
    if (results.length > 0 && user) {
      const meal: Meal = {
        id: Math.random().toString(36).substr(2, 9),
        type: mealType,
        items: results,
        timestamp: new Date().toISOString()
      };
      await db.addMeal(user.uid, new Date().toISOString().split('T')[0], meal);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    }
  };

  const resetScanner = () => {
    setImage(null);
    setResults([]);
    setIsSuccess(false);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-700 shadow-xl overflow-hidden">
            <div 
              onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              className={`aspect-square md:aspect-video bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 transition-all group overflow-hidden relative ${isAnalyzing ? 'cursor-wait pointer-events-none' : ''}`}
            >
              {image ? (
                <>
                  <img src={image} alt="Uploaded food" className="w-full h-full object-cover" />
                  {!isAnalyzing && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); resetScanner(); }}
                      className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-rose-500 transition-all"
                    >
                      <X size={20} />
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center text-center p-6">
                  <div className="p-6 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full mb-6 group-hover:scale-110 transition-transform shadow-inner">
                    <Camera size={48} />
                  </div>
                  <h3 className="text-xl font-black dark:text-white mb-2">Scan Your Meal</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">Our AI will automatically detect calories, protein, carbs and fats.</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            {isAnalyzing && (
              <div className="mt-8 flex flex-col items-center animate-in fade-in zoom-in-95">
                <div className="relative mb-6">
                  <div className="w-20 h-20 border-4 border-emerald-100 dark:border-emerald-900/30 rounded-full animate-ping opacity-20"></div>
                  <Loader2 className="animate-spin text-emerald-500 absolute inset-0 m-auto" size={40} />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-lg dark:text-white uppercase tracking-tight">Processing Image...</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Identifying ingredients with Gemini AI</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-full md:w-80 space-y-6">
          {results.length > 0 && !isAnalyzing ? (
            <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-xl animate-in slide-in-from-right-4 duration-500 h-fit">
              <div className="flex items-center gap-2 text-emerald-500 font-black text-xs uppercase tracking-widest mb-6">
                <Sparkles size={16} /> Detection Complete
              </div>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Select Meal</label>
                  <select 
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value as Meal['type'])}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl p-3 text-sm font-bold dark:text-white outline-none ring-1 ring-slate-100 dark:ring-slate-700"
                  >
                    <option>Breakfast</option>
                    <option>Lunch</option>
                    <option>Dinner</option>
                    <option>Snacks</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {results.map((item, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h4 className="font-black dark:text-white capitalize text-sm mb-1">{item.food}</h4>
                    <div className="flex justify-between items-end">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                        P: {item.protein}g | C: {item.carbs}g | F: {item.fat}g
                      </p>
                      <span className="font-black text-emerald-500 text-lg">{item.calories} <span className="text-[10px] text-slate-400">kcal</span></span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t border-slate-50 dark:border-slate-800 pt-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-400 font-bold text-xs uppercase">Total Detection</span>
                  <span className="text-2xl font-black dark:text-white">{results.reduce((acc, i) => acc + i.calories, 0)} kcal</span>
                </div>
                <button 
                  onClick={handleAddToDiary}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-emerald-200 dark:shadow-none"
                >
                  {isSuccess ? <><CheckCircle2 size={20} /> Saved to Diary</> : <><Plus size={20} /> Add to Diary</>}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-100 dark:bg-slate-800/40 p-8 rounded-[2.5rem] border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center opacity-50 h-[400px]">
              <div className="p-4 bg-white dark:bg-slate-800 rounded-full mb-4 shadow-sm">
                <ArrowRight className="text-slate-400 rotate-90 md:rotate-0" size={24} />
              </div>
              <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Awaiting Scan</p>
            </div>
          )}
          
          <div className="bg-emerald-500 text-white p-6 rounded-[2rem] shadow-lg shadow-emerald-100 dark:shadow-none">
            <h4 className="font-black uppercase text-xs tracking-widest mb-2 opacity-80">Quick Tip</h4>
            <p className="text-sm font-medium leading-relaxed">Place your meal in clear lighting. Avoid cluttered backgrounds for 99% accuracy in nutritional detection.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Vision;
