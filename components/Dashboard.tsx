import React from 'react';
import type { SOSCase } from '../types';
import { CaseStatus } from '../types';
import { AmbulanceIcon, HospitalIcon, LocationIcon, PoliceIcon, SpinnerIcon } from './icons';

interface DashboardProps {
  sosCase: SOSCase;
  resetCase: () => void;
}

const StatusPill: React.FC<{ status: CaseStatus }> = ({ status }) => {
  const statusConfig = {
    [CaseStatus.IDLE]: { text: 'Idle', color: 'bg-gray-500' },
    [CaseStatus.REQUESTING_LOCATION]: { text: 'Getting Location...', color: 'bg-blue-500' },
    [CaseStatus.LOCATION_FAILED]: { text: 'Location Failed', color: 'bg-red-500' },
    [CaseStatus.ALERTING]: { text: 'Alerting Responders', color: 'bg-yellow-500 animate-pulse' },
    [CaseStatus.ACCEPTED]: { text: 'Case Accepted', color: 'bg-green-500' },
    [CaseStatus.AMBULANCE_EN_ROUTE]: { text: 'Ambulance En Route', color: 'bg-green-600 animate-pulse' },
    [CaseStatus.NO_HOSPITALS_AVAILABLE]: { text: 'No Hospitals Available', color: 'bg-red-600' },
    [CaseStatus.COMPLETED]: { text: 'Response Completed', color: 'bg-gray-700' },
  };
  const config = statusConfig[status];
  return (
    <div className={`px-4 py-2 rounded-full text-white font-semibold text-lg ${config.color}`}>
      {config.text}
    </div>
  );
};

const ResponderCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    name?: string | null;
    distance?: number | null;
    status: 'Pending' | 'Notified' | 'Accepted' | 'Declined' | 'En Route';
    statusColor: string;
}> = ({ icon, title, name, distance, status, statusColor }) => (
  <div className="bg-gray-800 rounded-lg p-6 shadow-lg flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
    <div className="text-red-500">{icon}</div>
    <div className="flex-grow text-center md:text-left">
      <h3 className="text-xl font-bold text-gray-200">{title}</h3>
      <p className="text-gray-400">{name || 'Searching...'}</p>
      {distance !== undefined && distance !== null && <p className="text-sm text-gray-500">{distance.toFixed(2)} km away</p>}
    </div>
    <div className={`px-3 py-1 rounded-full text-sm font-semibold text-white ${statusColor}`}>
      {status}
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ sosCase, resetCase }) => {
  const { status, userLocation, hospitals, policeStation, alertedHospitalIndex, acceptedHospital } = sosCase;

  const getHospitalStatus = (hospital, index) => {
    if (acceptedHospital && acceptedHospital.id === hospital.id) return { text: 'Accepted', color: 'bg-green-500' };
    if (acceptedHospital && acceptedHospital.id !== hospital.id) return { text: 'Notified', color: 'bg-gray-600' };
    if (status === CaseStatus.ALERTING && index === alertedHospitalIndex) return { text: 'Notifying...', color: 'bg-yellow-500 animate-pulse' };
    if (index < alertedHospitalIndex) return { text: 'Declined', color: 'bg-red-500' };
    return { text: 'Pending', color: 'bg-blue-500' };
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-red-500 mb-4 sm:mb-0">Emergency In Progress</h1>
        <StatusPill status={status} />
      </div>

      <div className="space-y-6">
        {userLocation && (
          <div className="bg-gray-800 rounded-lg p-6 shadow-lg flex items-center space-x-4">
            <LocationIcon className="w-8 h-8 text-blue-400" />
            <div>
              <h3 className="text-xl font-bold text-gray-200">Incident Location</h3>
              <p className="text-gray-400">{`Lat: ${userLocation.lat.toFixed(5)}, Lng: ${userLocation.lng.toFixed(5)}`}</p>
            </div>
          </div>
        )}

        {status !== CaseStatus.REQUESTING_LOCATION && (
          <>
            <ResponderCard 
              icon={<PoliceIcon className="w-12 h-12" />}
              title="Police Department"
              name={policeStation?.name}
              distance={policeStation?.distance}
              status="Notified"
              statusColor="bg-blue-600"
            />
            {acceptedHospital ? (
                 <ResponderCard 
                    icon={<HospitalIcon className="w-12 h-12" />}
                    title="Responding Hospital"
                    name={acceptedHospital.name}
                    distance={acceptedHospital.distance}
                    status="Accepted"
                    statusColor="bg-green-500"
                />
            ) : (
                <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
                   <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center"><HospitalIcon className="w-6 h-6 mr-2" />Hospitals</h3>
                   <div className="space-y-3">
                    {hospitals.map((h, i) => {
                        const hospitalStatus = getHospitalStatus(h, i);
                        return (
                             <div key={h.id} className="flex justify-between items-center bg-gray-700 p-3 rounded">
                                <div>
                                    <p className="font-semibold">{h.name}</p>
                                    <p className="text-sm text-gray-400">{h.distance?.toFixed(2)} km away</p>
                                </div>
                                <span className={`px-2 py-1 text-xs font-bold rounded-full text-white ${hospitalStatus.color}`}>{hospitalStatus.text}</span>
                             </div>
                        )
                    })}
                   </div>
                </div>
            )}
            
            {status === CaseStatus.AMBULANCE_EN_ROUTE && (
                <ResponderCard 
                    icon={<AmbulanceIcon className="w-12 h-12" />}
                    title="Ambulance"
                    name={`${acceptedHospital?.name} Ambulance`}
                    status="En Route"
                    statusColor="bg-green-600 animate-pulse"
                />
            )}
          </>
        )}

        {(status === CaseStatus.LOCATION_FAILED || status === CaseStatus.NO_HOSPITALS_AVAILABLE || status === CaseStatus.COMPLETED) && (
          <div className="text-center mt-8">
            <p className="text-red-400 mb-4">{sosCase.error}</p>
            <button
              onClick={resetCase}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Start Over
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
