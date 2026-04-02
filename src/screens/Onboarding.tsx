import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, Flame, Target, User, Activity, Calculator, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { UserProfile, Goal, ActivityLevel } from '../types';
import { cn } from '../lib/utils';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    gender: 'male',
    goal: 'maintain',
    activity_level: 'moderate',
    unit_system: 'metric',
    onboarding_done: false
  });

  const calculateGoals = () => {
    const { weight_kg, height_cm, age, gender, activity_level, goal } = formData;
    if (!weight_kg || !height_cm || !age) return;

    // Mifflin-St Jeor Formula
    let bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age);
    bmr = gender === 'male' ? bmr + 5 : bmr - 161;

    const activityMultipliers: Record<ActivityLevel, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      athlete: 1.9
    };

    let tdee = bmr * activityMultipliers[activity_level as ActivityLevel];

    // Goal adjustments
    if (goal === 'lose_weight') tdee -= 500;
    if (goal === 'gain_muscle') tdee += 500;

    const calories = Math.round(tdee);
    
    // Default macro split: 30% P, 40% C, 30% F
    const protein = Math.round((calories * 0.3) / 4);
    const carbs = Math.round((calories * 0.4) / 4);
    const fat = Math.round((calories * 0.3) / 9);

    setFormData(prev => ({
      ...prev,
      daily_calorie_goal: calories,
      daily_protein_goal: protein,
      daily_carbs_goal: carbs,
      daily_fat_goal: fat,
      water_goal_ml: 2500
    }));
  };

  const handleNext = () => {
    if (step === 4) calculateGoals();
    if (step === 5) {
      handleFinish();
      return;
    }
    setStep(step + 1);
  };

  const handleFinish = async () => {
    if (!auth.currentUser) return;
    const finalProfile = {
      ...formData,
      uid: auth.currentUser.uid,
      onboarding_done: true
    } as UserProfile;

    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), finalProfile);
      onComplete(finalProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${auth.currentUser.uid}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1117] text-white p-6 flex flex-col">
      {/* Progress Bar */}
      <div className="flex space-x-2 mb-12">
        {[1, 2, 3, 4, 5].map(s => (
          <div 
            key={s} 
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-500",
              s <= step ? "bg-teal-500" : "bg-gray-800"
            )} 
          />
        ))}
      </div>

      <div className="flex-1">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="w-20 h-20 bg-teal-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-teal-500/20">
                <Flame size={40} className="text-white" />
              </div>
              <div className="space-y-2">
                <h1 className="text-4xl font-extrabold tracking-tight">Welcome to Cal AI</h1>
                <p className="text-gray-400 text-lg">Track smarter, live healthier. Let's get to know you better.</p>
              </div>
              <div className="space-y-4">
                <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest">Your Name</label>
                <input 
                  type="text" 
                  placeholder="Enter your name"
                  className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 text-xl focus:border-teal-500 outline-none transition-colors"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">What's your goal?</h2>
                <p className="text-gray-400">We'll tailor your nutrition plan based on this.</p>
              </div>
              <div className="grid gap-4">
                {[
                  { id: 'lose_weight', label: 'Lose Weight', icon: Target },
                  { id: 'maintain', label: 'Maintain Weight', icon: User },
                  { id: 'gain_muscle', label: 'Gain Muscle', icon: Flame },
                  { id: 'eat_healthier', label: 'Eat Healthier', icon: Activity },
                  { id: 'improve_performance', label: 'Improve Performance', icon: Zap }
                ].map(g => (
                  <button
                    key={g.id}
                    onClick={() => setFormData({ ...formData, goal: g.id as Goal })}
                    className={cn(
                      "flex items-center p-5 rounded-2xl border-2 transition-all text-left",
                      formData.goal === g.id 
                        ? "bg-teal-600/10 border-teal-500 text-white" 
                        : "bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700"
                    )}
                  >
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mr-4", formData.goal === g.id ? "bg-teal-500 text-white" : "bg-gray-800")}>
                      <g.icon size={24} />
                    </div>
                    <span className="text-lg font-bold">{g.label}</span>
                    {formData.goal === g.id && <Check className="ml-auto text-teal-500" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Tell us about yourself</h2>
                <p className="text-gray-400">This helps us calculate your calorie needs accurately.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Age</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 text-xl outline-none"
                    value={formData.age || ''}
                    onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Gender</label>
                  <select 
                    className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 text-xl outline-none appearance-none"
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Height (cm)</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 text-xl outline-none"
                    value={formData.height_cm || ''}
                    onChange={e => setFormData({ ...formData, height_cm: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Weight (kg)</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 text-xl outline-none"
                    value={formData.weight_kg || ''}
                    onChange={e => setFormData({ ...formData, weight_kg: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Activity Level</h2>
                <p className="text-gray-400">How active are you on a daily basis?</p>
              </div>
              <div className="grid gap-3">
                {[
                  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, little exercise' },
                  { id: 'light', label: 'Lightly Active', desc: '1-3 days/week exercise' },
                  { id: 'moderate', label: 'Moderately Active', desc: '3-5 days/week' },
                  { id: 'active', label: 'Very Active', desc: '6-7 days/week' },
                  { id: 'athlete', label: 'Athlete', desc: 'Twice daily training' }
                ].map(a => (
                  <button
                    key={a.id}
                    onClick={() => setFormData({ ...formData, activity_level: a.id as ActivityLevel })}
                    className={cn(
                      "flex flex-col p-4 rounded-2xl border-2 transition-all text-left",
                      formData.activity_level === a.id 
                        ? "bg-teal-600/10 border-teal-500 text-white" 
                        : "bg-gray-900 border-gray-800 text-gray-400"
                    )}
                  >
                    <span className="text-lg font-bold">{a.label}</span>
                    <span className="text-sm opacity-60">{a.desc}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-center">Your Daily Goal</h2>
                <p className="text-gray-400 text-center">Based on your info, here's our recommendation.</p>
              </div>
              
              <div className="bg-[#1F2937] rounded-3xl p-8 flex flex-col items-center space-y-4 border border-gray-800">
                <Calculator size={48} className="text-teal-500" />
                <div className="text-center">
                  <div className="text-5xl font-extrabold text-white">{formData.daily_calorie_goal}</div>
                  <div className="text-gray-400 font-bold uppercase tracking-widest mt-1">Calories / Day</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-900 rounded-2xl">
                  <div className="text-red-500 font-bold">{formData.daily_protein_goal}g</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Protein</div>
                </div>
                <div className="text-center p-4 bg-gray-900 rounded-2xl">
                  <div className="text-orange-500 font-bold">{formData.daily_carbs_goal}g</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Carbs</div>
                </div>
                <div className="text-center p-4 bg-gray-900 rounded-2xl">
                  <div className="text-blue-500 font-bold">{formData.daily_fat_goal}g</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Fat</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-8">
        {step > 1 && (
          <button 
            onClick={() => setStep(step - 1)}
            className="flex items-center space-x-2 text-gray-500 font-bold"
          >
            <ChevronLeft size={20} />
            <span>Back</span>
          </button>
        )}
        <button 
          onClick={handleNext}
          disabled={step === 1 && !formData.name}
          className="ml-auto bg-white text-black px-8 py-4 rounded-2xl font-bold flex items-center space-x-2 hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <span>{step === 5 ? "Get Started" : "Continue"}</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};
