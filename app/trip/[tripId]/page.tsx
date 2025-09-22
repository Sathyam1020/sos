'use client';

import { SosAlert } from '@/components/SosAlert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useBroadcastChannel } from '@/hooks/useBroadcastChannel';
import { Trip, getTrip } from '@/lib/storage';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, Clock, MapPin, Users } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Dynamically import MapView to avoid SSR issues
const MapView = dynamic(
  () => import('@/components/MapView').then((mod) => ({ default: mod.MapView })),
  { ssr: false }
);

export default function TripAdminPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [currentSosAlert, setCurrentSosAlert] = useState<any>(null);
  const { message } = useBroadcastChannel();

  useEffect(() => {
    const loadTrip = () => {
      const tripData = getTrip(tripId);
      setTrip(tripData);

      // Trip will always exist now due to auto-creation in getTrip
      // No need to redirect to home
    };

    loadTrip();

    // Refresh every 5 seconds to get latest data
    const interval = setInterval(loadTrip, 5000);
    return () => clearInterval(interval);
  }, [tripId]);

  useEffect(() => {
    if (message) {
      if (message.type === 'TRIP_UPDATED' && message.trip?.id === tripId) {
        setTrip(message.trip);
      }

      if (message.type === 'SOS_EVENT' && message.tripId === tripId) {
        setCurrentSosAlert(message.sosEvent);
      }
    }
  }, [message, tripId]);

  if (!trip) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading trip...</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: Trip['status']) => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-100 text-gray-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'finished':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: Trip['status']) => {
    switch (status) {
      case 'not-started':
        return 'Not Started';
      case 'active':
        return 'Active';
      case 'finished':
        return 'Finished';
      default:
        return 'Unknown';
    }
  };

  const lastLocation = trip.locations[trip.locations.length - 1];
  const participantUrl = `${window.location.origin}/trip/${tripId}/participant`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SosAlert
        sosEvent={currentSosAlert}
        onDismiss={() => setCurrentSosAlert(null)}
      />

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => router.push('/')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>

            <Badge className={getStatusColor(trip.status)}>
              {getStatusText(trip.status)}
            </Badge>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500 rounded-lg text-white">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Trip {trip.id.slice(-8)}
              </h1>
              <p className="text-gray-600">
                Created {new Date(trip.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Trip Stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <MapPin className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold">Location Updates</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{trip.locations.length}</p>
              {lastLocation && (
                <p className="text-sm text-gray-600">
                  Last: {new Date(lastLocation.timestamp).toLocaleTimeString()}
                </p>
              )}
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="font-semibold">SOS Events</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{trip.sosEvents.length}</p>
              {trip.sosEvents.length > 0 && (
                <p className="text-sm text-gray-600">
                  Last: {new Date(trip.sosEvents[trip.sosEvents.length - 1].timestamp).toLocaleTimeString()}
                </p>
              )}
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-green-500" />
                <h3 className="font-semibold">Duration</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {trip.locations.length > 0
                  ? `${Math.round((Date.now() - trip.createdAt) / 60000)}m`
                  : '0m'
                }
              </p>
              <p className="text-sm text-gray-600">
                {trip.status === 'active' ? 'Ongoing' : 'Total'}
              </p>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-0 overflow-hidden h-96 lg:h-[500px]">
              <div className="h-full">
                <MapView trip={trip} />
              </div>
            </Card>
          </motion.div>

          {/* Trip Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Participant Link
              </h3>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Share this link with the participant:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={participantUrl}
                    readOnly
                    className="flex-1 text-sm border rounded px-3 py-2 bg-background font-mono"
                  />
                  <Button
                    onClick={() => navigator.clipboard.writeText(participantUrl)}
                    size="sm"
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </Card>

            {trip.sosEvents.length > 0 && (
              <Card className="p-4 border-red-200">
                <h3 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                  <AlertTriangle className="w-5 h-5" />
                  Recent SOS Events
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {trip.sosEvents.slice(-5).reverse().map((sos, index) => (
                    <div key={index} className="text-sm p-2 bg-red-50 rounded border border-red-100">
                      <div className="font-medium text-red-800">
                        🚨 Emergency Alert
                      </div>
                      <div className="text-red-600">
                        {new Date(sos.timestamp).toLocaleString()}
                      </div>
                      <div className="text-red-500 text-xs">
                        {sos.lat.toFixed(6)}, {sos.lng.toFixed(6)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {lastLocation && (
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Current Location</h3>
                <div className="space-y-1 text-sm">
                  <div className="text-gray-600">
                    Latitude: <span className="font-mono">{lastLocation.lat.toFixed(6)}</span>
                  </div>
                  <div className="text-gray-600">
                    Longitude: <span className="font-mono">{lastLocation.lng.toFixed(6)}</span>
                  </div>
                  <div className="text-gray-600">
                    Updated: {new Date(lastLocation.timestamp).toLocaleString()}
                  </div>
                </div>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}