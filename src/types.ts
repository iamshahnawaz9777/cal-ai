export type Goal = 'lose_weight' | 'gain_muscle' | 'maintain' | 'eat_healthier' | 'improve_performance';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface UserProfile {
  uid: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height_cm: number;
  weight_kg: number;
  goal_weight_kg: number;
  goal: Goal;
  activity_level: ActivityLevel;
  daily_calorie_goal: number;
  daily_protein_goal: number;
  daily_carbs_goal: number;
  daily_fat_goal: number;
  water_goal_ml: number;
  unit_system: 'metric' | 'imperial';
  onboarding_done: boolean;
  user_api_key?: string;
}

export interface Ingredient {
  name: string;
  calories: number;
}

export interface FoodLog {
  id?: string;
  uid: string;
  food_name: string;
  meal_category: MealCategory;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  health_score: number;
  servings: number;
  image_url?: string;
  ingredients: Ingredient[];
  source: 'camera_ai' | 'search' | 'barcode' | 'manual';
  logged_at: number; // Unix timestamp
  date_key: string; // yyyy-MM-dd
}

export interface WaterLog {
  id?: string;
  uid: string;
  amount_ml: number;
  logged_at: number;
  date_key: string;
}

export interface ExerciseLog {
  id?: string;
  uid: string;
  exercise_name: string;
  duration_minutes: number;
  intensity: 'low' | 'medium' | 'high';
  calories_burned: number;
  logged_at: number;
  date_key: string;
}

export interface WeightLog {
  id?: string;
  uid: string;
  weight_kg: number;
  logged_at: number;
  date_key: string;
}
