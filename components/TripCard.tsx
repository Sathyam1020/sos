'use client';

import { motion } from 'framer-motion';
import { MapPin, Clock, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trip } from '@/lib/storage';

interface TripCardProps {
  trip: Trip;
  onClick: () => void;
}

export const TripCard = ({ trip, onClick }: TripCardProps) => {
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

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className="p-4 cursor-pointer hover:shadow-md transition-shadow"
        onClick={onClick}
      >
        <div className="flex justify-between items-start mb-3">
          <div className="space-y-1">
            <h3 className="font-medium">Trip {trip.id.slice(-8)}</h3>
            <p className="text-sm text-muted-foreground">
              Created {formatDate(trip.createdAt)}
            </p>
          </div>
          <Badge className={getStatusColor(trip.status)}>
            {getStatusText(trip.status)}
          </Badge>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{trip.locations.length} locations</span>
          </div>
          
          {trip.sosEvents.length > 0 && (
            <div className="flex items-center gap-1 text-red-600">
              <AlertTriangle className="w-4 h-4" />
              <span>{trip.sosEvents.length} SOS</span>
            </div>
          )}
          
          {trip.status === 'active' && (
            <div className="flex items-center gap-1 text-blue-600">
              <Clock className="w-4 h-4" />
              <span>Live</span>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};