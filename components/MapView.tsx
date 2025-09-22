'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Trip, Location, SosEvent } from '@/lib/storage';

// Fix for default markers in Next.js
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapViewProps {
  trip: Trip;
}

export const MapView = ({ trip }: MapViewProps) => {
  const mapRef = useRef<any>(null);

  const sosIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9IiNFRjQ0NDQiLz4KPHB0aCBkPSJNMTIgOFYxMk00IDEyTDIwIDEyTTEyIDE2VjEyIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4K',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  const currentIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9IiMzQjgyRjYiLz4KPGNPCMX0YWQiIGN4PSIxMiIgY3k9IjEyIiByPSI0IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });

  const getCenter = (): [number, number] => {
    if (trip.locations.length > 0) {
      const lastLocation = trip.locations[trip.locations.length - 1];
      return [lastLocation.lat, lastLocation.lng];
    }
    // Default to San Francisco if no locations
    return [37.7749, -122.4194];
  };

  const pathCoordinates: [number, number][] = trip.locations.map(loc => [loc.lat, loc.lng]);
  const lastLocation = trip.locations[trip.locations.length - 1];

  useEffect(() => {
    if (mapRef.current && trip.locations.length > 0) {
      const map = mapRef.current;
      if (lastLocation) {
        map.setView([lastLocation.lat, lastLocation.lng], 15);
      }
    }
  }, [lastLocation, trip.locations.length]);

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={getCenter()}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Path line */}
        {pathCoordinates.length > 1 && (
          <Polyline
            positions={pathCoordinates}
            color="#3B82F6"
            weight={3}
            opacity={0.7}
          />
        )}
        
        {/* Current location marker */}
        {lastLocation && (
          <Marker 
            position={[lastLocation.lat, lastLocation.lng]} 
            icon={currentIcon}
          >
            <Popup>
              Current Location<br />
              {new Date(lastLocation.timestamp).toLocaleTimeString()}
            </Popup>
          </Marker>
        )}
        
        {/* SOS markers */}
        {trip.sosEvents.map((sos, index) => (
          <Marker 
            key={index}
            position={[sos.lat, sos.lng]} 
            icon={sosIcon}
          >
            <Popup>
              🚨 SOS Event<br />
              {new Date(sos.timestamp).toLocaleString()}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {trip.locations.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
          <p className="text-muted-foreground">No location data available</p>
        </div>
      )}
    </div>
  );
};