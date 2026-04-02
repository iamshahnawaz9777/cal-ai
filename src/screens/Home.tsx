import React, { useState, useEffect } from 'react';
import { Flame, Droplet, Zap, Wheat, Plus, Trash2, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { db, auth, OperationType, handleFirestoreError, addDoc } from '../firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { FoodLog, UserProfile, WaterLog } from '../types';
import { cn } from '../lib/utils';

interface RingProps {
  progress: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  icon?: React.ElementType;
}

const Ring = ({ progress, color, size = 120, strokeWidth = 12, icon: Icon }: RingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#374151"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      {Icon && (
        <div className="absolute">
          <Icon size={size * 0.25} className={cn("text-white opacity-80")} />
        </div>
      )}
    </div>
  );
};

export const Home = ({ profile }: { profile: UserProfile }) => {
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!auth.currentUser) return;

    const foodQuery = query(
      collection(db, 'food_logs'),
      where('uid', '==', auth.currentUser.uid),
      where('date_key', '==', today)
    );

    const waterQuery = query(
      collection(db, 'water_logs'),
      where('uid', '==', auth.currentUser.uid),
      where('date_key', '==', today)
    );

    const unsubscribeFood = onSnapshot(foodQuery, (snapshot) => {
      setFoodLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FoodLog)));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'food_logs'));

    const unsubscribeWater = onSnapshot(waterQuery, (snapshot) => {
      setWaterLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WaterLog)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'water_logs'));

    return () => {
      unsubscribeFood();
      unsubscribeWater();
    };
  }, [today]);

  const totals = foodLogs.reduce((acc, log) => ({
    calories: acc.calories + log.calories,
    protein: acc.protein + log.protein_g,
    carbs: acc.carbs + log.carbs_g,
    fat: acc.fat + log.fat_g,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const waterTotal = waterLogs.reduce((acc, log) => acc + log.amount_ml, 0);

  const calProgress = Math.min((totals.calories / profile.daily_calorie_goal) * 100, 100);
  const proteinProgress = Math.min((totals.protein / profile.daily_protein_goal) * 100, 100);
  const carbsProgress = Math.min((totals.carbs / profile.daily_carbs_goal) * 100, 100);
  const fatProgress = Math.min((totals.fat / profile.daily_fat_goal) * 100, 100);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'food_logs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `food_logs/${id}`);
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
            <Flame size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold">Cal AI</h1>
        </div>
        <div className="flex items-center space-x-3">
          <div className="bg-black px-3 py-1.5 rounded-full flex items-center space-x-1.5 border border-gray-800">
            <span className="text-orange-500">🔥</span>
            <span className="text-sm font-bold">15</span>
          </div>
          <div className="w-9 h-9 bg-gray-700 rounded-full border border-gray-600 overflow-hidden">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} alt="avatar" />
          </div>
        </div>
      </div>

      {/* Date Tabs */}
      <div className="flex space-x-6 border-b border-gray-800">
        <button className="pb-2 text-white border-b-2 border-teal-600 font-medium">Today</button>
        <button className="pb-2 text-gray-500 font-medium">Yesterday</button>
      </div>

      {/* Calorie Card */}
      <div className="bg-[#1F2937] rounded-2xl p-6 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <div className="text-4xl font-extrabold text-white">
            {Math.max(0, profile.daily_calorie_goal - totals.calories).toLocaleString()}
          </div>
          <div className="text-gray-400 font-medium">Calories left</div>
        </div>
        <Ring progress={calProgress} color={totals.calories > profile.daily_calorie_goal ? "#EF4444" : "#FFFFFF"} size={110} icon={Flame} />
      </div>

      {/* Macro Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#1F2937] rounded-2xl p-4 flex flex-col items-center space-y-3">
          <div className="text-lg font-bold">{Math.round(totals.protein)}g</div>
          <Ring progress={proteinProgress} color="#EF4444" size={60} strokeWidth={6} icon={Zap} />
          <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Protein</div>
        </div>
        <div className="bg-[#1F2937] rounded-2xl p-4 flex flex-col items-center space-y-3">
          <div className="text-lg font-bold">{Math.round(totals.carbs)}g</div>
          <Ring progress={carbsProgress} color="#F97316" size={60} strokeWidth={6} icon={Wheat} />
          <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Carbs</div>
        </div>
        <div className="bg-[#1F2937] rounded-2xl p-4 flex flex-col items-center space-y-3">
          <div className="text-lg font-bold">{Math.round(totals.fat)}g</div>
          <Ring progress={fatProgress} color="#3B82F6" size={60} strokeWidth={6} icon={Droplet} />
          <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Fat</div>
        </div>
      </div>

      {/* Water Widget */}
      <div className="bg-[#1F2937] rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-500">
            <Droplet size={24} />
          </div>
          <div>
            <div className="font-bold">Water</div>
            <div className="text-sm text-gray-400">{waterTotal} / {profile.water_goal_ml} ml</div>
          </div>
        </div>
        <div className="flex space-x-2">
          {[250, 500].map(amount => (
            <button
              key={amount}
              className="px-3 py-1.5 bg-gray-800 rounded-lg text-sm font-bold hover:bg-gray-700 transition-colors"
              onClick={async () => {
                try {
                  await addDoc(collection(db, 'water_logs'), {
                    uid: auth.currentUser?.uid,
                    amount_ml: amount,
                    logged_at: Date.now(),
                    date_key: today
                  });
                } catch (error) {
                  handleFirestoreError(error, OperationType.CREATE, 'water_logs');
                }
              }}
            >
              +{amount}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Logs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recently uploaded</h2>
          <button className="text-teal-500 text-sm font-bold">View all</button>
        </div>
        <div className="space-y-3">
          {foodLogs.length === 0 ? (
            <div className="bg-[#1F2937] rounded-2xl p-8 text-center text-gray-500 italic">
              No meals logged today yet.
            </div>
          ) : (
            foodLogs.map(log => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1F2937] rounded-2xl p-3 flex items-center space-x-4 group relative overflow-hidden"
              >
                <div className="w-16 h-16 bg-gray-800 rounded-xl overflow-hidden flex-shrink-0">
                  {log.image_url ? (
                    <img src={log.image_url} alt={log.food_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <Plus size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold truncate pr-2">{log.food_name}</h3>
                    <span className="text-xs text-gray-500">{format(log.logged_at, 'h:mm a')}</span>
                  </div>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-sm font-bold text-white">{Math.round(log.calories)} kcal</span>
                    <div className="flex space-x-2">
                      <span className="text-[10px] text-red-400 font-bold uppercase">{Math.round(log.protein_g)}P</span>
                      <span className="text-[10px] text-orange-400 font-bold uppercase">{Math.round(log.carbs_g)}C</span>
                      <span className="text-[10px] text-blue-400 font-bold uppercase">{Math.round(log.fat_g)}F</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => log.id && handleDelete(log.id)}
                  className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
