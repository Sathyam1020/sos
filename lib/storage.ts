export interface Location {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface SosEvent {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface Trip {
  id: string;
  status: "not-started" | "active" | "finished";
  locations: Location[];
  sosEvents: SosEvent[];
  createdAt: number;
}

const TRIPS_KEY = 'trip-tracker-trips';

export const getTrips = (): Trip[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(TRIPS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const getTrip = (tripId: string): Trip | null => {
  const trips = getTrips();
  const trip = trips.find(trip => trip.id === tripId);
  
  // If trip not found in localStorage, check if we can create a basic trip for sharing
  if (!trip) {
    // Create a basic trip structure that can be used for new participants
    const basicTrip: Trip = {
      id: tripId,
      status: 'not-started',
      locations: [],
      sosEvents: [],
      createdAt: Date.now()
    };
    
    // Save it to localStorage for this device
    saveTrip(basicTrip);
    return basicTrip;
  }
  
  return trip;
};

export const saveTrip = (trip: Trip): void => {
  if (typeof window === 'undefined') return;
  const trips = getTrips();
  const index = trips.findIndex(t => t.id === trip.id);
  
  if (index >= 0) {
    trips[index] = trip;
  } else {
    trips.push(trip);
  }
  
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  
  // Broadcast the change
  if (typeof window !== 'undefined' && window.BroadcastChannel) {
    const channel = new BroadcastChannel('trip-tracker');
    channel.postMessage({ type: 'TRIP_UPDATED', trip });
  }
};

export const deleteTrip = (tripId: string): void => {
  if (typeof window === 'undefined') return;
  const trips = getTrips().filter(trip => trip.id !== tripId);
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  
  // Broadcast the change
  if (typeof window !== 'undefined' && window.BroadcastChannel) {
    const channel = new BroadcastChannel('trip-tracker');
    channel.postMessage({ type: 'TRIP_DELETED', tripId });
  }
};

export const addLocationToTrip = (tripId: string, location: Location): void => {
  const trip = getTrip(tripId);
  if (!trip) return;
  
  trip.locations.push(location);
  saveTrip(trip);
};

export const addSosToTrip = (tripId: string, sosEvent: SosEvent): void => {
  const trip = getTrip(tripId);
  if (!trip) return;
  
  trip.sosEvents.push(sosEvent);
  saveTrip(trip);
  
  // Broadcast SOS event immediately
  if (typeof window !== 'undefined' && window.BroadcastChannel) {
    const channel = new BroadcastChannel('trip-tracker');
    channel.postMessage({ type: 'SOS_EVENT', tripId, sosEvent });
  }
};