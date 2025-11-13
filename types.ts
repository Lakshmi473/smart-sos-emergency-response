export interface Coordinates {
  lat: number;
  lng: number;
}

export interface EmergencyService {
  id: string;
  name: string;
  location: Coordinates;
  distance?: number;
}

export interface Hospital extends EmergencyService {
  type: 'hospital';
}

export interface PoliceStation extends EmergencyService {
  type: 'police';
}

export enum CaseStatus {
  IDLE = 'IDLE',
  REQUESTING_LOCATION = 'REQUESTING_LOCATION',
  LOCATION_FAILED = 'LOCATION_FAILED',
  ALERTING = 'ALERTING',
  ACCEPTED = 'ACCEPTED',
  AMBULANCE_EN_ROUTE = 'AMBULANCE_EN_ROUTE',
  NO_HOSPITALS_AVAILABLE = 'NO_HOSPITALS_AVAILABLE',
  COMPLETED = 'COMPLETED',
}

export interface SOSCase {
  status: CaseStatus;
  userLocation: Coordinates | null;
  hospitals: Hospital[];
  policeStation: PoliceStation | null;
  alertedHospitalIndex: number;
  acceptedHospital: Hospital | null;
  error: string | null;
}
