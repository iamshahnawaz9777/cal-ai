import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';
import { Calendar, TrendingUp, Award, Target, ChevronRight, ChevronLeft } from 'lucide-react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { FoodLog, UserProfile, WeightLog } from '../types';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { cn } from '../lib/utils';

interface AnalyticsProps {
  profile: UserProfile;
}

export const Analytics = ({ profile }: AnalyticsProps) => {
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [weightData, setWeightData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      try {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = subDays(new Date(), i);
          return format(date, 'yyyy-MM-dd');
        }).reverse();

        const foodQuery = query(
          collection(db, 'food_logs'),
          where('uid', '==', auth.currentUser.uid),
          where('date_key', 'in', last7Days),
          orderBy('logged_at', 'asc')
        );

        const snapshot = await getDocs(foodQuery);
        const logs = snapshot.docs.map(doc => doc.data() as FoodLog);

        const chartData = last7Days.map(date => {
          const dayLogs = logs.filter(l => l.date_key === date);
          const calories = dayLogs.reduce((sum, l) => sum + l.calories, 0);
          const protein = dayLogs.reduce((sum, l) => sum + l.protein_g, 0);
          const carbs = dayLogs.reduce((sum, l) => sum + l.carbs_g, 0);
          const fat = dayLogs.reduce((sum, l) => sum + l.fat_g, 0);
          
          return {
            name: format(new Date(date), 'EEE'),
            calories,
            protein,
            carbs,
            fat,
            goal: profile.daily_calorie_goal
          };
        });

        setWeeklyData(chartData);

        // Fetch weight data
        const weightQuery = query(
          collection(db, 'weight_logs'),
          where('uid', '==', auth.currentUser.uid),
          orderBy('logged_at', 'asc'),
          limit(30)
        );
        const weightSnapshot = await getDocs(weightQuery);
        setWeightData(weightSnapshot.docs.map(doc => {
          const data = doc.data() as WeightLog;
          return {
            date: format(data.logged_at, 'MMM d'),
            weight: data.weight_kg
          };
        }));

      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'food_logs');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile.daily_calorie_goal]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 border border-gray-800 p-3 rounded-xl shadow-2xl">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">{label}</p>
          <p className="text-lg font-bold text-white">{Math.round(payload[0].value)} kcal</p>
          <div className="flex space-x-3 mt-1">
            <span className="text-[10px] text-red-400 font-bold">P: {Math.round(payload[0].payload.protein)}g</span>
            <span className="text-[10px] text-orange-400 font-bold">C: {Math.round(payload[0].payload.carbs)}g</span>
            <span className="text-[10px] text-blue-400 font-bold">F: {Math.round(payload[0].payload.fat)}g</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="bg-gray-800 p-2 rounded-xl">
          <Calendar size={20} className="text-teal-500" />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1F2937] p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="w-10 h-10 bg-teal-600/20 rounded-xl flex items-center justify-center text-teal-500">
            <TrendingUp size={20} />
          </div>
          <div className="text-2xl font-extrabold">1,842</div>
          <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Avg Calories</div>
        </div>
        <div className="bg-[#1F2937] p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="w-10 h-10 bg-orange-600/20 rounded-xl flex items-center justify-center text-orange-500">
            <Award size={20} />
          </div>
          <div className="text-2xl font-extrabold">15 Days</div>
          <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Best Streak</div>
        </div>
      </div>

      {/* Calorie Trend Chart */}
      <div className="bg-[#1F2937] rounded-3xl p-6 border border-gray-800 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold flex items-center space-x-2">
            <Target size={18} className="text-teal-500" />
            <span>Calorie Intake</span>
          </h2>
          <div className="flex space-x-2">
            <button className="p-1 text-gray-500 hover:text-white"><ChevronLeft size={16} /></button>
            <span className="text-xs font-bold text-gray-400">This Week</span>
            <button className="p-1 text-gray-500 hover:text-white"><ChevronRight size={16} /></button>
          </div>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 'bold' }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 'bold' }} 
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#374151', opacity: 0.4 }} />
              <Bar dataKey="calories" radius={[6, 6, 0, 0]}>
                {weeklyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.calories > entry.goal ? '#EF4444' : '#0D9488'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weight Trend Chart */}
      <div className="bg-[#1F2937] rounded-3xl p-6 border border-gray-800 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold flex items-center space-x-2">
            <TrendingUp size={18} className="text-blue-500" />
            <span>Weight Trend</span>
          </h2>
          <button className="text-xs font-bold text-teal-500">Log Weight</button>
        </div>
        
        <div className="h-48 w-full">
          {weightData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 'bold' }} 
                />
                <YAxis 
                  domain={['dataMin - 2', 'dataMax + 2']}
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 'bold' }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px' }}
                  itemStyle={{ color: '#3B82F6', fontWeight: 'bold' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#3B82F6" 
                  strokeWidth={3} 
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500 italic text-sm">
              No weight data logged yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
