import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Package, CheckCircle2, X } from 'lucide-react';
import { useStore } from '../store';
import { REGIONS } from '../types';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Custom icons for the simulation
const merchantIcon = new L.Icon({
  iconUrl: 'https://cdn0.iconfinder.com/data/icons/small-n-flat/24/678111-map-marker-512.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

const userIcon = new L.Icon({
  iconUrl: 'https://cdn4.iconfinder.com/data/icons/small-n-flat/24/map-marker-512.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

const driverIcon = new L.DivIcon({
  html: `<div class="relative">
          <div class="absolute -inset-2 bg-orange-500/20 rounded-full animate-ping"></div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#f97316" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transform rotate-45"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
         </div>`,
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export const TrackingSimulation: React.FC = () => {
  const { country, orders } = useStore();
  const [isOpen, setIsOpen] = useState(true);
  const activeOrder = orders.find(o => o.status !== 'DELIVERED');
  
  if (!activeOrder || !isOpen) return null;

  const region = REGIONS[country];
  
  // Real coordinates for the simulation based on regional center
  const merchantPos: [number, number] = [region.center.lat + 0.005, region.center.lng + 0.005];
  const userPos: [number, number] = [region.center.lat, region.center.lng];
  
  const [driverPos, setDriverPos] = useState<[number, number]>(merchantPos);
  const [status, setStatus] = useState(0); // 0: Preparing, 1: Delivering, 2: Arrived

  useEffect(() => {
    if (status === 1) {
      const interval = setInterval(() => {
        setDriverPos(prev => {
          const newLat = prev[0] + (userPos[0] - prev[0]) * 0.05;
          const newLng = prev[1] + (userPos[1] - prev[1]) * 0.05;
          
          // If close enough, stop
          if (Math.abs(newLat - userPos[0]) < 0.0001 && Math.abs(newLng - userPos[1]) < 0.0001) {
            setStatus(2);
            clearInterval(interval);
            return userPos;
          }
          
          return [newLat, newLng];
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, userPos]);

  useEffect(() => {
    const statusInterval = setInterval(() => {
      setStatus(prev => {
        if (prev >= 2) return 2;
        return prev + 1;
      });
    }, 15000);

    return () => clearInterval(statusInterval);
  }, []);

  const STAGES = [
    { label: 'Preparando Pedido', icon: Package, color: 'text-brand-orange' },
    { label: 'En Camino', icon: Navigation, color: 'text-brand-green' },
    { label: '¡Llegó el pedido!', icon: CheckCircle2, color: 'text-brand-green' }
  ];

  const Current = STAGES[status];

  return (
    <div className="fixed bottom-8 left-8 z-[1000]">
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-4 w-80 overflow-hidden relative"
      >
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full transition-colors z-[1001]"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2 rounded-xl bg-gray-50 ${Current.color}`}>
            <Current.icon className="w-5 h-5 animate-pulse" />
          </div>
          <div className="text-left">
            <h4 className="text-[10px] font-black text-brand-green uppercase tracking-[0.2em]">Entrega Activa • {activeOrder.id}</h4>
            <p className="text-[10px] text-gray-500 font-bold uppercase">{Current.label}</p>
          </div>
        </div>

        <div className="h-48 bg-gray-100 rounded-2xl relative overflow-hidden mb-3 border border-gray-50 z-0">
          <MapContainer 
            center={region.center} 
            zoom={14} 
            scrollWheelZoom={false}
            zoomControl={false}
            attributionControl={false}
            dragging={false}
            doubleClickZoom={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            
            <Marker position={merchantPos} icon={merchantIcon} />
            <Marker position={userPos} icon={userIcon} />

            {status >= 1 && (
              <>
                <Polyline positions={[merchantPos, driverPos]} color="#f97316" dashArray="5, 10" />
                <Marker position={driverPos} icon={driverIcon} />
              </>
            )}
          </MapContainer>

          <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-lg text-[8px] font-bold text-gray-400 z-[1000]">
            © OpenStreetMap
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= status ? 'bg-brand-orange' : 'bg-gray-200'}`} />
            ))}
          </div>
          <div className="text-[8px] font-black text-brand-green uppercase tracking-widest opacity-40">
            PideYa Delivery Flow
          </div>
        </div>
      </motion.div>
    </div>
  );
};
