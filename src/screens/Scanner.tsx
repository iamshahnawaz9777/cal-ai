import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, X, Zap, Image as ImageIcon, Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { recognizeFood } from '../services/gemini';
import { FoodLog, UserProfile } from '../types';

interface ScannerProps {
  profile: UserProfile;
  onScanComplete: (result: Partial<FoodLog>, imageBase64: string) => void;
  onClose: () => void;
}

export const Scanner = ({ profile, onScanComplete, onClose }: ScannerProps) => {
  const webcamRef = useRef<Webcam>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [flash, setFlash] = useState(false);

  const capture = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setIsAnalyzing(true);
      try {
        const base64 = imageSrc.split(',')[1];
        const result = await recognizeFood(base64, profile.user_api_key);
        onScanComplete(result, imageSrc);
      } catch (error) {
        console.error('Scan failed:', error);
        alert('Could not identify food. Please try again.');
      } finally {
        setIsAnalyzing(false);
      }
    }
  }, [webcamRef, onScanComplete, profile.user_api_key]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 bg-gradient-to-b from-black/50 to-transparent">
        <button onClick={onClose} className="p-2 text-white hover:bg-white/20 rounded-full transition-colors">
          <X size={24} />
        </button>
        <h2 className="text-lg font-bold text-white">Scanner</h2>
        <button onClick={() => setFlash(!flash)} className={cn("p-2 rounded-full transition-colors", flash ? "bg-yellow-500 text-black" : "text-white hover:bg-white/20")}>
          <Zap size={24} />
        </button>
      </div>

      {/* Camera Preview */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "environment" }}
          className="w-full h-full object-cover"
        />
        
        {/* Reticle */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 border-2 border-white/30 rounded-3xl relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-2xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-2xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-2xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-2xl" />
          </div>
        </div>

        {/* Analyzing Overlay */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center space-y-4 z-20"
            >
              <div className="relative">
                <Loader2 size={48} className="text-teal-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-teal-500 rounded-full animate-ping" />
                </div>
              </div>
              <p className="text-white font-bold text-lg animate-pulse">Analyzing your food...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="bg-black p-8 flex flex-col items-center space-y-8">
        <div className="flex items-center space-x-12">
          <button className="flex flex-col items-center space-y-1 text-gray-400 hover:text-white transition-colors">
            <ImageIcon size={24} />
            <span className="text-[10px] uppercase font-bold tracking-wider">Library</span>
          </button>
          <button
            onClick={capture}
            disabled={isAnalyzing}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform disabled:opacity-50"
          >
            <div className="w-16 h-16 border-2 border-black rounded-full" />
          </button>
          <button className="flex flex-col items-center space-y-1 text-gray-400 hover:text-white transition-colors">
            <Search size={24} />
            <span className="text-[10px] uppercase font-bold tracking-wider">Search</span>
          </button>
        </div>
        
        <div className="bg-teal-600/20 px-6 py-2 rounded-full border border-teal-500/30">
          <span className="text-teal-400 text-sm font-bold">Scan Food</span>
        </div>
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
