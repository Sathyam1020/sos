export interface GeolocationPosition {
  lat: number;
  lng: number;
  timestamp: number;
}

export const getCurrentPosition = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          timestamp: Date.now(),
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};

export const requestLocationPermission = async (): Promise<boolean> => {
  try {
    if (!navigator.geolocation) {
      return false;
    }

    // Try to get current position to trigger permission request
    await getCurrentPosition();
    return true;
  } catch (error) {
    console.error('Location permission denied:', error);
    return false;
  }
};