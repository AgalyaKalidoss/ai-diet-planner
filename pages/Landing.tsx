import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../constants';
import { Shield, Zap, Target, Brain, ArrowRight } from 'lucide-react';

const Landing: React.FC = () => {
  const features = [
    { icon: Target, title: "Precision Tracking", desc: "Monitor macro-nutrients and calories with ease." },
    { icon: Brain, title: "AI Food Recognition", desc: "Snap a photo and get instant nutritional data." },
    { icon: Zap, title: "Smart Planning", desc: "Personalized meal plans that adapt to your progress." },
    { icon: Shield, title: "Healthy Habits", desc: "Track hydration and calculate BMI automatically." },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <Logo />
        <Link 
          to="/auth" 
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-full font-semibold transition-all shadow-lg shadow-emerald-200 dark:shadow-none"
        >
          Get Started
        </Link>
      </nav>

      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-8 leading-tight">
          Master Your Nutrition with <span className="text-emerald-500">AI Wisdom</span>
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-12">
          The all-in-one companion for tracking calories, planning meals, and achieving your dream physique using advanced Gemini AI models.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/auth" className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center justify-center gap-2">
            Start Your Journey <ArrowRight size={20} />
          </Link>
          <a href="#features" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 transition-all border border-slate-200 dark:border-slate-700">
            Learn More
          </a>
        </div>
      </section>

      <section id="features" className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <f.icon size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">{f.title}</h3>
              <p className="text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-12 text-center text-slate-500 dark:text-slate-400">
        <p>© 2024 NutriAI Assistant. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default Landing;