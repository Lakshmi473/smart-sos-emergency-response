import React, { useState, useEffect, useCallback, useReducer } from 'react';
import SOSButton from './components/SOSButton';
import Dashboard from './components/Dashboard';
import { MOCK_HOSPITALS, MOCK_POLICE_STATIONS, HOSPITAL_RESPONSE_TIMEOUT, AMBULANCE_ARRIVAL_TIME } from './constants';
import { calculateDistance, getUserLocation } from './services/locationService';
import type { SOSCase, Hospital, PoliceStation } from './types';
import { CaseStatus } from './types';
import { SpinnerIcon } from './components/icons';

const initialState: SOSCase = {
  status: CaseStatus.IDLE,
  userLocation: null,
  hospitals: [],
  policeStation: null,
  alertedHospitalIndex: -1,
  acceptedHospital: null,
  error: null,
};

type Action =
  | { type: 'START_SOS' }
  | { type: 'LOCATION_SUCCESS'; payload: { lat: number; lng: number } }
  | { type: 'LOCATION_FAILURE'; payload: string }
  | { type: 'PROCESS_SERVICES'; payload: { hospitals: Hospital[]; policeStation: PoliceStation } }
  | { type: 'ALERT_NEXT_HOSPITAL' }
  | { type: 'HOSPITAL_ACCEPTED'; payload: Hospital }
  | { type: 'NO_HOSPITALS_AVAILABLE' }
  | { type: 'DISPATCH_AMBULANCE' }
  | { type: 'COMPLETE_CASE' }
  | { type: 'RESET' };

function sosReducer(state: SOSCase, action: Action): SOSCase {
  switch (action.type) {
    case 'START_SOS':
      return { ...state, status: CaseStatus.REQUESTING_LOCATION, error: null };
    case 'LOCATION_SUCCESS':
      return { ...state, userLocation: action.payload };
    case 'LOCATION_FAILURE':
      return { ...state, status: CaseStatus.LOCATION_FAILED, error: action.payload };
    case 'PROCESS_SERVICES':
      return { ...state, status: CaseStatus.ALERTING, hospitals: action.payload.hospitals, policeStation: action.payload.policeStation, alertedHospitalIndex: 0 };
    case 'ALERT_NEXT_HOSPITAL':
      return { ...state, alertedHospitalIndex: state.alertedHospitalIndex + 1 };
    case 'HOSPITAL_ACCEPTED':
      return { ...state, status: CaseStatus.ACCEPTED, acceptedHospital: action.payload };
    case 'NO_HOSPITALS_AVAILABLE':
        return { ...state, status: CaseStatus.NO_HOSPITALS_AVAILABLE, error: 'No available hospitals could be reached.' };
    case 'DISPATCH_AMBULANCE':
      return { ...state, status: CaseStatus.AMBULANCE_EN_ROUTE };
    case 'COMPLETE_CASE':
      return { ...state, status: CaseStatus.COMPLETED, error: 'Response completed. If this were a real emergency, help would be on the way.' };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const App: React.FC = () => {
  const [sosCase, dispatch] = useReducer(sosReducer, initialState);
  const { status, userLocation, hospitals, alertedHospitalIndex, acceptedHospital } = sosCase;

  const handleSOSClick = useCallback(async () => {
    dispatch({ type: 'START_SOS' });
    try {
      const location = await getUserLocation();
      dispatch({ type: 'LOCATION_SUCCESS', payload: location });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown location error occurred.';
      dispatch({ type: 'LOCATION_FAILURE', payload: errorMessage });
    }
  }, []);

  // Process services once location is found
  useEffect(() => {
    if (userLocation) {
      const sortedHospitals = MOCK_HOSPITALS
        .map(h => ({ ...h, distance: calculateDistance(userLocation, h.location) }))
        .sort((a, b) => a.distance - b.distance);

      const nearestPoliceStation = MOCK_POLICE_STATIONS
        .map(p => ({ ...p, distance: calculateDistance(userLocation, p.location) }))
        .sort((a, b) => a.distance - b.distance)[0];

      dispatch({ type: 'PROCESS_SERVICES', payload: { hospitals: sortedHospitals, policeStation: nearestPoliceStation } });
    }
  }, [userLocation]);
  
  // Hospital alerting logic
  useEffect(() => {
    if (status === CaseStatus.ALERTING && alertedHospitalIndex < hospitals.length) {
      const currentHospital = hospitals[alertedHospitalIndex];
      const timer = setTimeout(() => {
        // Simulate hospital response (70% chance of accepting)
        if (Math.random() < 0.7) {
            dispatch({ type: 'HOSPITAL_ACCEPTED', payload: currentHospital });
        } else {
            // If declined, move to the next hospital
            if (alertedHospitalIndex + 1 < hospitals.length) {
                dispatch({ type: 'ALERT_NEXT_HOSPITAL' });
            } else {
                dispatch({ type: 'NO_HOSPITALS_AVAILABLE' });
            }
        }
      }, HOSPITAL_RESPONSE_TIMEOUT);

      return () => clearTimeout(timer);
    } else if (status === CaseStatus.ALERTING && alertedHospitalIndex >= hospitals.length) {
        dispatch({ type: 'NO_HOSPITALS_AVAILABLE' });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, alertedHospitalIndex, hospitals]);

  // Ambulance dispatch and case completion logic
  useEffect(() => {
    if (status === CaseStatus.ACCEPTED) {
        const timer = setTimeout(() => {
            dispatch({ type: 'DISPATCH_AMBULANCE' });
        }, 1000); // Short delay before showing ambulance is en route
        return () => clearTimeout(timer);
    }
    if (status === CaseStatus.AMBULANCE_EN_ROUTE) {
        const timer = setTimeout(() => {
            dispatch({ type: 'COMPLETE_CASE' });
        }, AMBULANCE_ARRIVAL_TIME); // Simulate ambulance arrival
        return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);


  const resetCase = () => dispatch({ type: 'RESET' });

  const renderContent = () => {
    if (status === CaseStatus.IDLE) {
      return <SOSButton onClick={handleSOSClick} isLoading={false} />;
    }
    if (status === CaseStatus.REQUESTING_LOCATION) {
        return (
            <div className="flex flex-col items-center justify-center text-center">
                <SpinnerIcon className="w-24 h-24 text-blue-500" />
                <p className="mt-8 text-gray-300 text-lg">Acquiring your GPS location...</p>
                <p className="text-gray-500 text-sm">Please approve the location request.</p>
            </div>
        );
    }
    return <Dashboard sosCase={sosCase} resetCase={resetCase} />;
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-900 text-white p-4">
       <div className="w-full max-w-4xl">
         {renderContent()}
       </div>
    </main>
  );
};

export default App;
