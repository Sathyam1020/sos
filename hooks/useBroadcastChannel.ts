'use client';

import { useEffect, useState } from 'react';

export interface BroadcastMessage {
  type: 'TRIP_UPDATED' | 'TRIP_DELETED' | 'SOS_EVENT';
  trip?: any;
  tripId?: string;
  sosEvent?: any;
}

export const useBroadcastChannel = (channelName: string = 'trip-tracker') => {
  const [message, setMessage] = useState<BroadcastMessage | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.BroadcastChannel) {
      return;
    }

    const channel = new BroadcastChannel(channelName);
    
    channel.onmessage = (event) => {
      setMessage(event.data);
    };

    return () => {
      channel.close();
    };
  }, [channelName]);

  const broadcast = (data: BroadcastMessage) => {
    if (typeof window !== 'undefined' && window.BroadcastChannel) {
      const channel = new BroadcastChannel(channelName);
      channel.postMessage(data);
    }
  };

  return { message, broadcast };
};