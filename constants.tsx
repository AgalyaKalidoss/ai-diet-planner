import React from 'react';
import { Activity } from 'lucide-react';

export const APP_NAME = "NutriAI";

export const Logo: React.FC = () => (
  <div className="flex items-center gap-2">
    <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-200">
      <Activity className="text-white" size={24} />
    </div>
    <span className="text-xl font-black dark:text-white tracking-tighter uppercase">Nutri<span className="text-emerald-500">AI</span></span>
  </div>
);