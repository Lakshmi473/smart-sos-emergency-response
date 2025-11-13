import type { Hospital, PoliceStation } from './types';

export const MOCK_HOSPITALS: Hospital[] = [
  { id: 'h1', name: 'City General Hospital', location: { lat: 34.0522, lng: -118.2437 }, type: 'hospital' },
  { id: 'h2', name: 'St. Jude Medical Center', location: { lat: 34.0600, lng: -118.2500 }, type: 'hospital' },
  { id: 'h3', name: 'Westside Emergency Care', location: { lat: 34.0450, lng: -118.2600 }, type: 'hospital' },
  { id: 'h4', name: 'Downtown Urgent Care', location: { lat: 34.0550, lng: -118.2390 }, type: 'hospital' },
  { id: 'h5', name: 'North Valley Hospital', location: { lat: 34.1522, lng: -118.2437 }, type: 'hospital' },
];

export const MOCK_POLICE_STATIONS: PoliceStation[] = [
  { id: 'p1', name: 'Central Police Precinct', location: { lat: 34.0500, lng: -118.2450 }, type: 'police' },
  { id: 'p2', name: 'Metro Division HQ', location: { lat: 34.0650, lng: -118.2550 }, type: 'police' },
  { id: 'p3', name: 'Harbor Police Station', location: { lat: 33.7414, lng: -118.2836 }, type: 'police' },
];

export const HOSPITAL_RESPONSE_TIMEOUT = 20000; // 20 seconds
export const AMBULANCE_ARRIVAL_TIME = 30000; // 30 seconds
