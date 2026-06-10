/**
 * Location utilities for detecting and working with Kenya administrative divisions
 */

import type { County, Constituency, Ward, UserLocation } from './types';

/**
 * Detect user's location using browser geolocation API
 * and reverse geocode to Kenya administrative divisions
 */
export async function detectUserLocation(): Promise<UserLocation | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Call API to find nearest ward
          const response = await fetch('/api/location/reverse-geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude, longitude }),
          });

          if (!response.ok) {
            resolve(null);
            return;
          }

          const location: UserLocation = await response.json();
          resolve(location);
        } catch (error) {
          console.error('Reverse geocoding error:', error);
          resolve(null);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        resolve(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

/**
 * Calculate distance between two geographic points using Haversine formula
 * @returns distance in meters
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance in meters
}

/**
 * Format distance for display
 */
export function formatDistance(meters: number, language: 'sw' | 'en' = 'sw'): string {
  if (meters < 1000) {
    return language === 'sw' ? `${Math.round(meters)}m` : `${Math.round(meters)}m`;
  }

  const km = meters / 1000;
  return language === 'sw' ? `${km.toFixed(1)}km` : `${km.toFixed(1)}km`;
}

/**
 * Get user's saved location preference from localStorage
 */
export function getSavedLocation(): {
  countyId?: number;
  constituencyId?: number;
  wardId?: number;
} | null {
  if (typeof window === 'undefined') return null;

  const saved = localStorage.getItem('medpulse:location');
  if (!saved) return null;

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

/**
 * Save user's location preference to localStorage
 */
export function saveLocation(location: {
  countyId?: number;
  constituencyId?: number;
  wardId?: number;
}): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('medpulse:location', JSON.stringify(location));
}

/**
 * Clear saved location
 */
export function clearSavedLocation(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('medpulse:location');
}
