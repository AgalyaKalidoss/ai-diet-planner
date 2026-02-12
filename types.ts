
// Enums for user preferences and goals
export enum Goal {
  LOSS = "Weight Loss",
  GAIN = "Muscle Gain",
  HEALTHY = "Maintenance"
}

export enum DietPreference {
  VEG = "Vegetarian",
  NON_VEG = "Non-Vegetarian",
  VEGAN = "Vegan"
}

export enum Gender {
  MALE = "Male",
  FEMALE = "Female",
  OTHER = "Other"
}

// Interfaces for nutrition and user data
export interface NutritionInfo {
  food: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  id: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  items: NutritionInfo[];
  timestamp: string;
}

export interface DailyIntake {
  date: string;
  meals: Meal[];
  water: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  age: number;
  gender: Gender;
  weight: number;
  height: number;
  goal: Goal;
  dietPreference: DietPreference;
  bmi: number;
  dailyCalorieTarget: number;
  waterTarget: number;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
