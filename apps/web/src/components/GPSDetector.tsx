'use client';

import React from 'react';
import { Button, LoadingSpinner } from '@medpulse/ui';
import { detectUserLocation } from '@medpulse/shared';
import { apiClient } from '@medpulse/api-client';
import type { UserLocation } from '@medpulse/shared';

export interface GPSDetectorProps {
  language: 'sw' | 'en';
  onLocationDetected: (location: UserLocation) => void;
  onError?: (error: string) => void;
}

export function GPSDetector({ language, onLocationDetected, onError }: GPSDetectorProps) {
  const [detecting, setDetecting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleDetectLocation = async () => {
    setDetecting(true);
    setError(null);

    try {
      // First, get browser GPS coordinates
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'));
          return;
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocode to find ward/county
      const response = await apiClient.reverseGeocode(latitude, longitude);

      if (response.success && response.data) {
        onLocationDetected(response.data);
      } else {
        throw new Error(response.error?.message || 'Failed to detect location');
      }
    } catch (err: any) {
      const errorMessage =
        err.code === 1
          ? language === 'sw'
            ? 'Ruhusa ya mahali ilikataliwa'
            : 'Location permission denied'
          : err.code === 2
          ? language === 'sw'
            ? 'Mahali hayapatikani'
            : 'Location unavailable'
          : language === 'sw'
          ? 'Imeshindwa kugundua mahali'
          : 'Failed to detect location';

      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        onClick={handleDetectLocation}
        disabled={detecting}
        fullWidth
      >
        {detecting ? (
          <>
            <LoadingSpinner size="sm" />
            <span className="ml-2">
              {language === 'sw' ? 'Inagundua...' : 'Detecting...'}
            </span>
          </>
        ) : (
          <>
            📍 {language === 'sw' ? 'Gundua Mahali Pangu' : 'Detect My Location'}
          </>
        )}
      </Button>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
