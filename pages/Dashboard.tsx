import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Droplets, 
  Flame, 
  Target, 
  Download,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  CartesianGrid
} from 'recharts';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { UserProfile, DailyIntake } from '../types';
import jsPDF from 'jspdf';

const Dashboard: React.FC = () => {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [today, setToday] = useState<DailyIntake | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authUser) {
      refreshData();
    }
  }, [authUser]);

  const refreshData = async () => {
    if (!authUser) return;
    setIsLoading(true);
    const date = new Date().toISOString().split('T')[0];
    const [userData, todayData] = await Promise.all([
      db.getUserProfile(authUser.uid),
      db.getIntake(authUser.uid, date)
    ]);
    setUser(userData);
    setToday(todayData);
    setIsLoading(false);
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-emerald-500/20 rounded-full animate-ping opacity-25"></div>
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
        </div>
        <p className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">Syncing Health Metrics...</p>
      </div>
    );
  }

  const totals = today?.meals.reduce((acc, meal) => {
    meal.items.forEach(item => {
      acc.cal += item.calories;
      acc.pro += item.protein;
      acc.carb += item.carbs;
      acc.fat += item.fat;
    });
    return acc;
  }, { cal: 0, pro: 0, carb: 0, fat: 0 }) || { cal: 0, pro: 0, carb: 0, fat: 0 };

  const calPercent = Math.min((totals.cal / user.dailyCalorieTarget) * 100, 100);
  const waterPercent = Math.min(((today?.water || 0) / user.waterTarget) * 100, 100);

  const macroData = [
    { name: 'Protein', value: totals.pro || 1, color: '#10b981' },
    { name: 'Carbs', value: totals.carb || 1, color: '#3b82f6' },
    { name: 'Fat', value: totals.fat || 1, color: '#f59e0b' },
  ];

  const mealChartData = [
    { name: 'Breakfast', cal: today?.meals.filter(m => m.type === 'Breakfast').reduce((a, m) => a + m.items.reduce((sum, i) => sum + i.calories, 0), 0) || 0 },
    { name: 'Lunch', cal: today?.meals.filter(m => m.type === 'Lunch').reduce((a, m) => a + m.items.reduce((sum, i) => sum + i.calories, 0), 0) || 0 },
    { name: 'Dinner', cal: today?.meals.filter(m => m.type === 'Dinner').reduce((a, m) => a + m.items.reduce((sum, i) => sum + i.calories, 0), 0) || 0 },
    { name: 'Snacks', cal: today?.meals.filter(m => m.type === 'Snacks').reduce((a, m) => a + m.items.reduce((sum, i) => sum + i.calories, 0), 0) || 0 },
  ];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('NutriAI Health Summary', 20, 25);
    doc.setFontSize(12);
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 20, 35);
    doc.text(`User: ${user.name}`, 20, 45);
    doc.text(`Goal: ${user.goal}`, 20, 52);
    doc.line(20, 60, 190, 60);
    doc.text(`Calories: ${totals.cal} / ${user.dailyCalorieTarget} kcal`, 20, 75);
    doc.text(`Protein: ${totals.pro}g`, 20, 85);
    doc.text(`Carbs: ${totals.carb}g`, 20, 95);
    doc.text(`Fat: ${totals.fat}g`, 20, 105);
    doc.text(`Water Intake: ${today?.water || 0}ml / ${user.waterTarget}ml`, 20, 120);
    doc.save(`NutriAI_Daily_Report.pdf`);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="md:hidden">
          <h2 className="text-3xl font-black dark:text-white">DASHBOARD</h2>
          <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Health Overview</p>
        </div>
        <div className="hidden md:block">
           <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">Daily performance and macro distribution.</p>
        </div>
        <button 
          onClick={exportPDF}
          className="flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-[1.5rem] font-black shadow-xl shadow-emerald-200 dark:shadow-none hover:bg-emerald-600 transition-all active:scale-95 text-sm uppercase tracking-widest"
        >
          <Download size={20} /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        <StatCard icon={<Flame />} title="Energy" value={totals.cal} unit="kcal" goal={user.dailyCalorieTarget} percent={calPercent} color="rose" />
        <StatCard icon={<Droplets />} title="Hydration" value={today?.water || 0} unit="ml" goal={user.waterTarget} percent={waterPercent} color="blue" />
        <StatCard icon={<Activity />} title="Body Index" value={user.bmi.toFixed(1)} unit="BMI" goal={25} percent={Math.min((user.bmi / 25) * 100, 100)} color="emerald" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
        <div className="xl:col-span-3 bg-white dark:bg-slate-800/60 backdrop-blur-md p-8 md:p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50 shadow-sm transition-theme">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">Energy Distribution</h3>
            <div className="px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest">Kcal Per Meal</div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mealChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}}
                />
                <Tooltip 
                  cursor={{fill: 'rgba(0,0,0,0.02)'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 800}}
                />
                <Bar dataKey="cal" radius={[12, 12, 12, 12]} barSize={50}>
                  {mealChartData.map((e, i) => <Cell key={i} fill={['#10b981', '#3b82f6', '#f59e0b', '#ef4444'][i % 4]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-2 bg-white dark:bg-slate-800/60 backdrop-blur-md p-8 md:p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50 shadow-sm transition-theme flex flex-col items-center">
          <h3 className="text-xl font-black mb-10 dark:text-white uppercase tracking-tight w-full text-left">Macro Balance</h3>
          <div className="h-[280px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={macroData} 
                  innerRadius={80} 
                  outerRadius={110} 
                  paddingAngle={8} 
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {macroData.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Macros</span>
               <span className="text-3xl font-black dark:text-white">{totals.pro + totals.carb + totals.fat}g</span>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-6 w-full">
            {macroData.map(m => (
              <div key={m.name} className="flex flex-col items-center gap-1.5 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl">
                <div className="w-2.5 h-2.5 rounded-full mb-1" style={{backgroundColor: m.color}}></div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.name}</span>
                <span className="text-lg font-black dark:text-white">{m.value}g</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, unit, goal, percent, color }: any) => {
  const bgColors: any = {
    rose: 'bg-rose-500/10 text-rose-500',
    blue: 'bg-blue-500/10 text-blue-500',
    emerald: 'bg-emerald-500/10 text-emerald-500'
  };
  const barColors: any = {
    rose: 'bg-rose-500',
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500'
  };
  
  return (
    <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50 shadow-sm transition-theme card-hover">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-[1.5rem] ${bgColors[color]} transition-theme`}>
          {React.cloneElement(icon, { size: 28, strokeWidth: 2.5 })}
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Daily Goal</p>
          <p className="text-sm font-black dark:text-white">{goal} {unit}</p>
        </div>
      </div>
      <div className="flex items-baseline gap-1.5">
        <h3 className="text-4xl font-black dark:text-white tracking-tighter transition-theme">{value}</h3>
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{unit}</span>
      </div>
      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-2 mb-6">{title}</p>
      <div className="w-full h-3 bg-slate-100 dark:bg-slate-900/80 rounded-full overflow-hidden">
        <div 
          className={`h-full ${barColors[color]} rounded-full transition-all duration-1000 ease-out shadow-lg`} 
          style={{width: `${percent}%`}}
        ></div>
      </div>
      <div className="mt-3 flex justify-between">
         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{Math.round(percent)}% Complete</span>
         {percent >= 100 && <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Goal Met!</span>}
      </div>
    </div>
  );
};

export default Dashboard;