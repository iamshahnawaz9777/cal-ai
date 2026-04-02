import React, { useState } from 'react';
import { ChevronLeft, Share2, MoreVertical, Bookmark, Plus, Minus, Check, Sparkles, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { FoodLog, UserProfile, MealCategory } from '../types';
import { cn } from '../lib/utils';

interface NutritionDetailProps {
  result: Partial<FoodLog>;
  imageBase64?: string;
  onClose: () => void;
  onLogComplete: () => void;
}

export const NutritionDetail = ({ result, imageBase64, onClose, onLogComplete }: NutritionDetailProps) => {
  const [servings, setServings] = useState(1);
  const [isLogging, setIsLogging] = useState(false);

  const multiplier = servings;
  const calories = (result.calories || 0) * multiplier;
  const protein = (result.protein_g || 0) * multiplier;
  const carbs = (result.carbs_g || 0) * multiplier;
  const fat = (result.fat_g || 0) * multiplier;

  const handleLog = async () => {
    if (!auth.currentUser) return;
    setIsLogging(true);
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      await addDoc(collection(db, 'food_logs'), {
        uid: auth.currentUser.uid,
        food_name: result.food_name,
        meal_category: result.meal_category || 'Lunch',
        calories,
        protein_g: protein,
        carbs_g: carbs,
        fat_g: fat,
        health_score: result.health_score,
        servings,
        image_url: imageBase64, // In a real app, upload to storage first
        ingredients: result.ingredients,
        source: result.source || 'camera_ai',
        logged_at: Date.now(),
        date_key: today
      });
      onLogComplete();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'food_logs');
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0D1117] z-50 overflow-y-auto pb-24">
      {/* Hero Image */}
      <div className="relative h-64 w-full">
        {imageBase64 ? (
          <img src={imageBase64} alt="Food" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <Sparkles size={48} className="text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1117] to-transparent opacity-60" />
        
        {/* Header Controls */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
          <button onClick={onClose} className="p-2 bg-black/40 text-white rounded-full backdrop-blur-md">
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center space-x-2">
            <button className="p-2 bg-black/40 text-white rounded-full backdrop-blur-md">
              <Share2 size={20} />
            </button>
            <button className="p-2 bg-black/40 text-white rounded-full backdrop-blur-md">
              <MoreVertical size={20} />
            </button>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white font-bold text-lg">
          Nutrition
        </div>
      </div>

      {/* Content */}
      <div className="p-4 -mt-6 relative z-10 bg-[#0D1117] rounded-t-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bookmark size={20} className="text-teal-500" />
            <span className="bg-gray-800 px-3 py-1 rounded-full text-xs font-bold text-gray-400">
              {format(new Date(), 'h:mm a')}
            </span>
          </div>
        </div>

        <div className="flex items-start justify-between">
          <h1 className="text-2xl font-bold flex-1 pr-4">{result.food_name}</h1>
          <div className="flex items-center bg-gray-800 rounded-xl p-1 border border-gray-700">
            <button 
              onClick={() => setServings(Math.max(0.5, servings - 0.5))}
              className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Minus size={18} />
            </button>
            <span className="px-3 font-bold min-w-[3rem] text-center">{servings}</span>
            <button 
              onClick={() => setServings(servings + 0.5)}
              className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* Calories Card */}
        <div className="bg-[#1F2937] rounded-2xl p-5 flex items-center justify-between border border-gray-800">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-500">
              <Sparkles size={24} />
            </div>
            <div>
              <div className="text-sm text-gray-400 font-medium">Calories</div>
              <div className="text-3xl font-extrabold">{Math.round(calories)}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Health Score</div>
            <div className="text-2xl font-bold text-teal-500">{result.health_score}/10</div>
          </div>
        </div>

        {/* Macro Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#1F2937] rounded-2xl p-4 border border-gray-800">
            <div className="text-red-500 mb-1"><Zap size={18} /></div>
            <div className="text-lg font-bold">{Math.round(protein)}g</div>
            <div className="text-xs text-gray-500 font-bold uppercase">Protein</div>
          </div>
          <div className="bg-[#1F2937] rounded-2xl p-4 border border-gray-800">
            <div className="text-orange-500 mb-1"><Plus size={18} /></div>
            <div className="text-lg font-bold">{Math.round(carbs)}g</div>
            <div className="text-xs text-gray-500 font-bold uppercase">Carbs</div>
          </div>
          <div className="bg-[#1F2937] rounded-2xl p-4 border border-gray-800">
            <div className="text-blue-500 mb-1"><Minus size={18} /></div>
            <div className="text-lg font-bold">{Math.round(fat)}g</div>
            <div className="text-xs text-gray-500 font-bold uppercase">Fat</div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Ingredients</h2>
          <div className="flex flex-wrap gap-2">
            {result.ingredients?.map((ing, idx) => (
              <div key={idx} className="bg-gray-800 px-4 py-2 rounded-xl text-sm font-medium border border-gray-700 flex items-center space-x-2">
                <span>{ing.name}</span>
                <span className="text-gray-500 text-xs">{Math.round(ing.calories * multiplier)} kcal</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#0D1117] border-t border-gray-800 flex space-x-4 z-50">
        <button 
          onClick={onClose}
          className="flex-1 py-4 rounded-2xl border border-gray-700 font-bold hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
        >
          <Sparkles size={18} />
          <span>Fix Results</span>
        </button>
        <button 
          onClick={handleLog}
          disabled={isLogging}
          className="flex-[2] py-4 bg-white text-black rounded-2xl font-bold hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isLogging ? (
            <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Check size={20} />
              <span>Done</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
