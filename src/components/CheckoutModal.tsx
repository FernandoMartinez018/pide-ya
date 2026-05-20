import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { REGIONS, CountryCode } from '../types';
import { MapPin, CreditCard, Banknote, X, ArrowRight, CheckCircle2, Bike, Search } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon issue
import 'leaflet/dist/leaflet.css';

const customIcon = new L.Icon({
  iconUrl: 'https://cdn0.iconfinder.com/data/icons/small-n-flat/24/678111-map-marker-512.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function MapController({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

function LocationMarker({ position, setPosition, onAddressFound }: { 
  position: [number, number], 
  setPosition: (pos: [number, number]) => void,
  onAddressFound: (addr: string) => void
}) {
  const map = useMapEvents({
    click(e) {
      const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      reverseGeocode(newPos, onAddressFound);
    },
  });

  const reverseGeocode = async (pos: [number, number], callback: (addr: string) => void) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos[0]}&lon=${pos[1]}`);
      const data = await response.json();
      if (data.display_name) {
        callback(data.display_name);
      }
    } catch (e) {
      console.error('Geocoding failed', e);
    }
  };

  return (
    <Marker 
      position={position} 
      icon={customIcon}
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const newPos = marker.getLatLng();
          const posArray: [number, number] = [newPos.lat, newPos.lng];
          setPosition(posArray);
          reverseGeocode(posArray, onAddressFound);
        }
      }}
    />
  );
}

export const CheckoutModal: React.FC = () => {
  const { 
    isCheckoutOpen, 
    setCheckoutOpen, 
    checkoutStep, 
    setCheckoutStep, 
    country, 
    cart, 
    clearCart,
    addOrder
  } = useStore();
  
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [markerPosition, setMarkerPosition] = useState<[number, number]>([0, 0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const region = REGIONS[country];

  useEffect(() => {
    if (isCheckoutOpen && checkoutStep === 'address') {
      setMarkerPosition([region.center.lat, region.center.lng]);
    }
  }, [isCheckoutOpen, checkoutStep, region]);

  const handleSearch = async () => {
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const first = data[0];
        const newPos: [number, number] = [parseFloat(first.lat), parseFloat(first.lon)];
        setMarkerPosition(newPos);
        setAddress(first.display_name);
      } else {
        toast.error('Dirección no encontrada');
      }
    } catch (e) {
      toast.error('Error al buscar la dirección');
    } finally {
      setIsSearching(false);
    }
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = total * region.taxRate;
  const grandTotal = total + tax;

  const handleNext = () => {
    if (checkoutStep === 'address') {
      if (!address) {
        toast.error('Por favor ingresa o selecciona una dirección');
        return;
      }
      setCheckoutStep('payment');
    } else if (checkoutStep === 'payment') {
      processOrder();
    }
  };

  const processOrder = async () => {
    setIsProcessing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newOrder = {
        id: `ORD-${Math.random().toString(36).substring(7).toUpperCase()}`,
        userId: '1',
        regionId: country,
        status: 'PAID' as const,
        totalAmount: grandTotal,
        currency: region.currency,
        createdAt: new Date()
      };
      
      addOrder(newOrder);
      setCheckoutStep('success');
      clearCart();
    } catch (e) {
      toast.error('Error al procesar el pedido');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCheckoutOpen(false)}
            className="absolute inset-0 bg-brand-green/60 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="flex h-[600px]">
              {/* Left Side: Steps Info */}
              <div className="hidden md:flex w-1/4 bg-brand-green p-8 flex-col justify-between text-white">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-8">PideYa<span className="text-brand-orange">.</span></h3>
                  <div className="space-y-6">
                    <StepIndicator active={checkoutStep === 'address'} done={checkoutStep !== 'address'} label="Dirección" icon={MapPin} />
                    <StepIndicator active={checkoutStep === 'payment'} done={checkoutStep === 'success'} label="Pago" icon={CreditCard} />
                    <StepIndicator active={checkoutStep === 'success'} done={false} label="Confirmación" icon={CheckCircle2} />
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Total a Pagar</p>
                  <p className="text-xl font-black">{formatCurrency(grandTotal, region.currency, region.symbol, region.locale)}</p>
                </div>
              </div>

              {/* Right Side: Step Content */}
              <div className="flex-1 p-8 flex flex-col relative overflow-hidden bg-white">
                <button 
                  onClick={() => setCheckoutOpen(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors z-[1001]"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>

                <div className="flex-1 flex flex-col">
                  {checkoutStep === 'address' && (
                    <div className="h-full flex flex-col gap-4">
                      <h2 className="text-2xl font-black text-brand-green uppercase tracking-tighter">¿Dónde entregamos?</h2>
                      
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input 
                            type="text" 
                            placeholder="Busca tu dirección o marca en el mapa"
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-brand-orange outline-none font-medium text-sm transition-all shadow-inner"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                          />
                        </div>
                        <button 
                          onClick={handleSearch}
                          disabled={isSearching}
                          className="bg-brand-orange text-white px-4 rounded-xl font-bold uppercase text-xs hover:bg-brand-green transition-colors disabled:opacity-50"
                        >
                          {isSearching ? '...' : 'Buscar'}
                        </button>
                      </div>
                      
                      <div className="flex-1 rounded-3xl overflow-hidden border-4 border-gray-50 shadow-inner relative z-0">
                        <MapContainer 
                          center={[region.center.lat, region.center.lng]} 
                          zoom={region.zoom} 
                          scrollWheelZoom={true}
                        >
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          />
                          <MapController center={markerPosition} zoom={13} />
                          <LocationMarker position={markerPosition} setPosition={setMarkerPosition} onAddressFound={setAddress} />
                        </MapContainer>

                        <div className="absolute top-4 left-4 right-4 z-[1000] pointer-events-none">
                          <div className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3">
                            <div className="w-8 h-8 bg-brand-orange text-white rounded-xl flex items-center justify-center">
                              <MapPin className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-[8px] font-black text-brand-green uppercase opacity-50">Dirección Seleccionada</p>
                              <p className="text-[10px] font-black text-brand-green uppercase truncate">{address || 'Haz clic en el mapa'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 'payment' && (
                    <div className="h-full flex flex-col">
                      <h2 className="text-2xl font-black text-brand-green uppercase tracking-tighter mb-6 text-left">Método de Pago</h2>
                      <div className="space-y-4">
                        <PaymentOption 
                          selected={paymentMethod === 'card'} 
                          onClick={() => setPaymentMethod('card')}
                          icon={CreditCard}
                          label="Tarjeta de Crédito / Débito"
                          description="Pago seguro y automático"
                        />
                        <PaymentOption 
                          selected={paymentMethod === 'cash'} 
                          onClick={() => setPaymentMethod('cash')}
                          icon={Banknote}
                          label="Efectivo Contra Entrega"
                          description="Paga al recibir tu pedido"
                        />
                      </div>
                      
                      <div className="mt-auto pt-6 border-t border-gray-50">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Resumen</span>
                          <span className="text-lg font-black text-brand-green">{formatCurrency(grandTotal, region.currency, region.symbol, region.locale)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 'success' && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                       <SuccessAnimation />
                       <h2 className="text-3xl font-black text-brand-green uppercase tracking-tighter mb-2">¡Pedido Realizado!</h2>
                       <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-8">Un repartidor ya está tomando el pedido</p>
                       <motion.button
                         whileTap={{ scale: 0.95 }}
                         onClick={() => setCheckoutOpen(false)}
                         className="px-8 py-3 bg-brand-green text-white rounded-2xl font-black uppercase tracking-widest hover:bg-brand-orange transition-all shadow-xl"
                       >
                         Seguir Pedido
                       </motion.button>
                    </div>
                  )}
                </div>

                {checkoutStep !== 'success' && (
                  <div className="mt-8">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      disabled={isProcessing}
                      onClick={handleNext}
                      className="w-full bg-brand-orange text-white py-4 rounded-[1.25rem] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-brand-green transition-all shadow-lg shadow-orange-100 disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>{checkoutStep === 'address' ? 'Siguiente' : 'Pagar Ahora'}</span>
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </motion.button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const StepIndicator = ({ active, done, label, icon: Icon }: any) => (
  <div className={cn("flex items-center gap-4 transition-all duration-500", active ? "opacity-100 scale-105" : "opacity-40")}>
    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", active ? "bg-brand-orange text-white" : done ? "bg-white text-brand-green" : "bg-white/10 text-white")}>
      <Icon className="w-5 h-5" />
    </div>
    <span className="font-black uppercase tracking-tighter text-sm whitespace-nowrap">{label}</span>
  </div>
);

const PaymentOption = ({ selected, onClick, icon: Icon, label, description }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full p-5 rounded-3xl border-2 transition-all flex items-center gap-4 text-left",
      selected ? "border-brand-orange bg-orange-50/30 shadow-lg" : "border-gray-100 hover:border-gray-200"
    )}
  >
    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", selected ? "bg-brand-orange text-white" : "bg-gray-100 text-gray-400")}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <h4 className="font-black text-brand-green uppercase tracking-tighter">{label}</h4>
      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{description}</p>
    </div>
  </button>
);

const SuccessAnimation = () => (
  <div className="relative w-full h-56 mb-8 flex items-center justify-center">
    <div className="absolute bottom-4 left-0 right-0 h-2 bg-gray-100 rounded-full overflow-hidden">
       <motion.div 
         animate={{ x: [0, -100] }}
         transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
         className="w-[200%] h-full bg-[repeating-linear-gradient(90deg,#ddd_0,#ddd_20px,#f9fafb_20px,#f9fafb_40px)]"
       />
    </div>

    <motion.div
      animate={{ 
        y: [0, -4, 0],
        x: [-20, 20, -20]
      }}
      transition={{ 
        y: { repeat: Infinity, duration: 0.5, ease: 'easeInOut' },
        x: { repeat: Infinity, duration: 4, ease: 'easeInOut' }
      }}
      className="relative z-10"
    >
      <div className="relative">
        <img 
          src="/src/assets/images/delivery_rider_animated_style_1779301397166.png" 
          alt="Repartidor" 
          className="w-48 h-48 object-contain drop-shadow-2xl"
          referrerPolicy="no-referrer"
        />
        <div className="absolute -left-4 top-1/2 -translate-y-1/2 space-y-2">
           <motion.div animate={{ x: [-10, 0], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.3 }} className="w-8 h-1 bg-brand-orange rounded-full" />
           <motion.div animate={{ x: [-15, 0], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-6 h-1 bg-brand-orange rounded-full" />
           <motion.div animate={{ x: [-12, 0], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.25 }} className="w-7 h-1 bg-brand-orange rounded-full" />
        </div>
      </div>
    </motion.div>
  </div>
);

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
