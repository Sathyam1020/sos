'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, MapPin } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { TripCard } from '@/components/TripCard';
import { CreateTripModal } from '@/components/CreateTripModal';
import { Trip, getTrips, saveTrip } from '@/lib/storage';
import { useBroadcastChannel } from '@/hooks/useBroadcastChannel';

export default function Home() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTripId, setNewTripId] = useState('');
  const { message } = useBroadcastChannel();

  useEffect(() => {
    setTrips(getTrips());
  }, []);

  useEffect(() => {
    if (message) {
      if (message.type === 'TRIP_UPDATED' || message.type === 'TRIP_DELETED') {
        setTrips(getTrips());
      }
    }
  }, [message]);

  const createTrip = () => {
    const tripId = uuidv4();
    const newTrip: Trip = {
      id: tripId,
      status: 'not-started',
      locations: [],
      sosEvents: [],
      createdAt: Date.now(),
    };
    
    saveTrip(newTrip);
    setTrips(getTrips());
    setNewTripId(tripId);
    setShowCreateModal(true);
  };

  const openTripAdmin = (tripId: string) => {
    router.push(`/trip/${tripId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-500 rounded-full text-white">
              <MapPin className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Trip Dashboard</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Create and monitor trips with real-time location tracking and emergency alerts
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Button 
            onClick={createTrip}
            size="lg"
            className="w-full sm:w-auto mx-auto flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-6 px-8 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
          >
            <Plus className="w-6 h-6" />
            Create New Trip
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {trips.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No trips yet</h3>
              <p className="text-gray-500 mb-6">Create your first trip to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Recent Trips ({trips.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {trips.map((trip) => (
                  <motion.div
                    key={trip.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <TripCard 
                      trip={trip} 
                      onClick={() => openTripAdmin(trip.id)}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        <CreateTripModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          tripId={newTripId}
        />
      </div>
    </div>
  );
}