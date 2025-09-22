'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SosEvent } from '@/lib/storage';

interface SosAlertProps {
  sosEvent: SosEvent | null;
  onDismiss: () => void;
}

export const SosAlert = ({ sosEvent, onDismiss }: SosAlertProps) => {
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (sosEvent && typeof window !== 'undefined') {
      // Create audio element for alarm sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmUfCEOZ2u7AcycD');
      audio.loop = true;
      audio.volume = 0.7;
      
      // Play alarm
      audio.play().catch(console.error);
      
      setAudioRef(audio);
      
      return () => {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      };
    }
  }, [sosEvent]);

  const handleDismiss = () => {
    if (audioRef) {
      audioRef.pause();
      audioRef.currentTime = 0;
    }
    onDismiss();
  };

  return (
    <AnimatePresence>
      {sosEvent && (
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -100 }}
          className="fixed top-4 left-4 right-4 z-50"
        >
          <motion.div
            animate={{ 
              backgroundColor: ['#EF4444', '#DC2626', '#EF4444'],
            }}
            transition={{ 
              duration: 1,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className="bg-red-500 text-white p-4 rounded-lg shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ 
                    duration: 0.5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                >
                  <AlertTriangle className="w-6 h-6" />
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg">🚨 SOS TRIGGERED!</h3>
                  <p className="text-sm opacity-90">
                    {new Date(sosEvent.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDismiss}
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <VolumeX className="w-4 h-4 mr-1" />
                  Stop Alarm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};