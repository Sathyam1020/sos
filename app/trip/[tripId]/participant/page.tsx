'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentPosition, requestLocationPermission } from '@/lib/geolocation';
import { Trip, addLocationToTrip, addSosToTrip, getTrip, saveTrip } from '@/lib/storage';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Clock, MapPin, Play, Square } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function ParticipantPage() {
  const params = useParams();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [isNewTrip, setIsNewTrip] = useState(false);

  const trackingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const startLocationTracking = () => {
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }

      const trackLocation = async () => {
        try {
          const position = await getCurrentPosition();
          addLocationToTrip(tripId, position);
          setLastUpdate(Date.now());
          setError(null);
        } catch (err) {
          console.error('Failed to get location:', err);
          setError('Failed to get location. Please check your GPS settings.');
        }
      };

      // Track immediately
      trackLocation();

      // Then track every 10 seconds
      trackingIntervalRef.current = setInterval(trackLocation, 10000);
    };

    const loadTrip = () => {
      const tripData = getTrip(tripId);
      setTrip(tripData);

      // Check if this is a newly created trip (just created from shared link)
      if (tripData && tripData.createdAt > Date.now() - 5000) {
        setIsNewTrip(true);
      }

      if (tripData?.status === 'active') {
        setIsTracking(true);
        startLocationTracking();
      }
    };

    loadTrip();
  }, [tripId]);

  const startLocationTracking = () => {
    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
    }

    const trackLocation = async () => {
      try {
        const position = await getCurrentPosition();
        addLocationToTrip(tripId, position);
        setLastUpdate(Date.now());
        setError(null);
      } catch (err) {
        console.error('Failed to get location:', err);
        setError('Failed to get location. Please check your GPS settings.');
      }
    };

    // Track immediately
    trackLocation();

    // Then track every 10 seconds
    trackingIntervalRef.current = setInterval(trackLocation, 10000);
  };

  const stopLocationTracking = () => {
    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopLocationTracking();
    };
  }, []);

  const handleStartJourney = async () => {
    try {
      setError(null);
      const hasPermission = await requestLocationPermission();

      if (!hasPermission) {
        setError('Location permission is required to track your journey.');
        setLocationPermission(false);
        return;
      }

      setLocationPermission(true);

      if (trip) {
        const updatedTrip = { ...trip, status: 'active' as const };
        saveTrip(updatedTrip);
        setTrip(updatedTrip);
        setIsTracking(true);
        startLocationTracking();
      }
    } catch (err) {
      console.error('Failed to start journey:', err);
      setError('Failed to start journey. Please try again.');
    }
  };

  const handleFinishTrip = () => {
    stopLocationTracking();
    setIsTracking(false);

    if (trip) {
      const updatedTrip = { ...trip, status: 'finished' as const };
      saveTrip(updatedTrip);
      setTrip(updatedTrip);
    }
  };

  const handleSOS = async () => {
    try {
      const position = await getCurrentPosition();
      addSosToTrip(tripId, position);

      // Visual feedback
      document.body.style.backgroundColor = '#EF4444';
      setTimeout(() => {
        document.body.style.backgroundColor = '';
      }, 1000);

    } catch (err) {
      console.error('Failed to send SOS:', err);
      setError('Failed to send SOS. Please try again.');
    }
  };

  if (!trip) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <Card className="p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Trip Not Found</h2>
          <p className="text-gray-600">The trip you&apos;re looking for doesn&apos;t exist or has been deleted.</p>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: Trip['status']) => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-100 text-gray-800';
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'finished':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-6 max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-2 bg-blue-500 rounded-lg text-white">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Trip Participant</h1>
              <p className="text-sm text-gray-600">ID: {trip.id.slice(-8)}</p>
            </div>
          </div>

          <Badge className={getStatusColor(trip.status)}>
            {trip.status === 'not-started' && 'Ready to Start'}
            {trip.status === 'active' && 'Journey Active'}
            {trip.status === 'finished' && 'Trip Completed'}
          </Badge>
        </motion.div>

        {/* New Trip from Shared Link Notification */}
        <AnimatePresence>
          {isNewTrip && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4"
            >
              <Card className="p-3 bg-blue-50 border-blue-200">
                <p className="text-blue-700 text-sm text-center">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  You&apos;ve joined a new trip! You can start tracking your location when ready.
                </p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4"
            >
              <Card className="p-3 bg-red-50 border-red-200">
                <p className="text-red-700 text-sm text-center">{error}</p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Info */}
        {trip.status === 'active' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6"
          >
            <Card className="p-4 bg-green-50 border-green-200">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-green-800 font-medium">Tracking Active</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-green-700">
                    <div className="font-medium">Locations</div>
                    <div>{trip.locations.length}</div>
                  </div>
                  <div className="text-green-700">
                    <div className="font-medium">Last Update</div>
                    <div>
                      {lastUpdate
                        ? new Date(lastUpdate).toLocaleTimeString()
                        : 'Starting...'
                      }
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Main Actions */}
        <div className="space-y-4">
          {trip.status === 'not-started' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleStartJourney}
                  size="lg"
                  className="w-full py-8 text-xl font-semibold bg-green-600 hover:bg-green-700 text-white rounded-2xl shadow-lg"
                >
                  <Play className="w-8 h-8 mr-3" />
                  Start Journey
                </Button>
              </motion.div>

              <p className="text-sm text-gray-600 mt-4 leading-relaxed">
                This will request location permissions and begin tracking your journey.
                Location updates will be sent every 10 seconds.
              </p>
            </motion.div>
          )}

          {trip.status === 'active' && (
            <>
              {/* SOS Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{
                    boxShadow: ['0 0 0 0 rgba(239, 68, 68, 0.4)', '0 0 0 20px rgba(239, 68, 68, 0)', '0 0 0 0 rgba(239, 68, 68, 0.4)']
                  }}
                  transition={{
                    boxShadow: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                  }}
                >
                  <Button
                    onClick={handleSOS}
                    size="lg"
                    className="w-full py-12 text-2xl font-bold bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-xl border-4 border-red-300"
                  >
                    <AlertTriangle className="w-12 h-12 mr-4" />
                    <div>
                      <div>🚨 SOS</div>
                      <div className="text-sm font-normal opacity-90">Emergency Alert</div>
                    </div>
                  </Button>
                </motion.div>

                <p className="text-center text-sm text-red-600 font-medium mt-3">
                  Press in case of emergency
                </p>
              </motion.div>

              {/* Finish Trip Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Button
                    onClick={handleFinishTrip}
                    variant="secondary"
                    size="lg"
                    className="w-full py-6 text-lg font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl"
                  >
                    <Square className="w-6 h-6 mr-2" />
                    Finish Trip
                  </Button>
                </motion.div>
              </motion.div>
            </>
          )}

          {trip.status === 'finished' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <Card className="p-6 bg-blue-50 border-blue-200">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-blue-800 mb-2">Trip Completed</h2>
                <p className="text-blue-600 mb-4">
                  Your journey has been successfully tracked and finished.
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-blue-700">
                    <div className="font-medium">Total Locations</div>
                    <div className="text-lg">{trip.locations.length}</div>
                  </div>
                  <div className="text-blue-700">
                    <div className="font-medium">SOS Events</div>
                    <div className="text-lg">{trip.sosEvents.length}</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Permission Status */}
        {locationPermission === false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4"
          >
            <Card className="p-3 bg-yellow-50 border-yellow-200">
              <p className="text-yellow-700 text-sm text-center">
                Location access is required for trip tracking. Please enable location permissions in your browser settings.
              </p>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}