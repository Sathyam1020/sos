'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CreateTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
}

export const CreateTripModal = ({ isOpen, onClose, tripId }: CreateTripModalProps) => {
  const [copied, setCopied] = useState(false);
  const [participantUrl, setParticipantUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setParticipantUrl(`${window.location.origin}/trip/${tripId}/participant`);
    }
  }, [tripId]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(participantUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="w-full max-w-md p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Trip Created Successfully</h2>
                <Button variant="ghost" size="sm" onClick={onClose}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Trip ID:</p>
                <p className="font-mono text-sm bg-muted p-2 rounded">{tripId}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Share this link with the participant:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={participantUrl}
                    readOnly
                    className="flex-1 text-sm border rounded px-3 py-2 bg-background"
                  />
                  <Button
                    onClick={copyToClipboard}
                    size="sm"
                    className="shrink-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              {copied && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-green-600"
                >
                  Link copied to clipboard!
                </motion.p>
              )}
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};