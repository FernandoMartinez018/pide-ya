import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { Product, Merchant, REGIONS } from '../types';
import { ShoppingCart, Star, Clock, ArrowLeft, Store, MapPin, ChevronRight, Search } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

const merchantIcon = new L.Icon({
  iconUrl: 'https://cdn0.iconfinder.com/data/icons/small-n-flat/24/678111-map-marker-512.png',
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

function MapFlyTo({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 15);
  }, [center, map]);
  return null;
}

export const Catalog: React.FC = () => {
  const { country, addToCart, selectedMerchant, setSelectedMerchant } = useStore();
  const region = REGIONS[country];
  
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  useEffect(() => {
    const fetchMerchants = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/merchants', {
          headers: { 'x-country-code': country }
        });
        const data = await res.json();
        setMerchants(data);
      } catch (e) {
        console.error(e);
        toast.error('Error al cargar establecimientos');
      } finally {
        setLoading(false);
      }
    };
    fetchMerchants();
    // Reset selected merchant when country changes
    setSelectedMerchant(null);
  }, [country, setSelectedMerchant]);

  useEffect(() => {
    if (selectedMerchant) {
      const fetchProducts = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/merchants/${selectedMerchant.id}/products`, {
            headers: { 'x-country-code': country }
          });
          const data = await res.json();
          setProducts(data);
        } catch (e) {
          console.error(e);
          toast.error('Error al cargar productos');
        } finally {
          setLoading(false);
        }
      };
      fetchProducts();
    }
  }, [selectedMerchant, country]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: Number(product.basePrice),
      quantity: 1
    });
    toast.success(`${product.name} añadido`, {
      description: `Desde ${selectedMerchant?.name}`,
    });
  };

  if (loading && merchants.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Sincronizando con nodo {region.name}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <button 
            onClick={() => setSelectedMerchant(null)}
            className="group flex items-center gap-2 mb-2"
          >
            {selectedMerchant && <ArrowLeft className="w-5 h-5 text-brand-orange group-hover:-translate-x-1 transition-transform" />}
            <h2 className="text-3xl font-black text-brand-green uppercase tracking-tighter">
              {selectedMerchant ? selectedMerchant.name : `Explora ${region.name}`}
            </h2>
          </button>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">
            {selectedMerchant ? selectedMerchant.description : 'Los mejores establecimientos cerca de ti'}
          </p>
        </div>

        {!selectedMerchant && (
          <div className="flex bg-gray-100 p-1 rounded-2xl">
            <button 
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-brand-green' : 'text-gray-400'}`}
            >
              Lista
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'map' ? 'bg-white shadow-sm text-brand-green' : 'text-gray-400'}`}
            >
              Mapa
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!selectedMerchant ? (
          viewMode === 'grid' ? (
            <motion.div 
              key="merchants-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {merchants.map((merchant) => (
                <MerchantCard 
                  key={merchant.id} 
                  merchant={merchant} 
                  onClick={() => setSelectedMerchant(merchant)} 
                />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="merchants-map"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="h-[500px] rounded-[2.5rem] overflow-hidden border-4 border-gray-50 shadow-2xl relative z-0"
            >
              <MapContainer 
                center={[region.center.lat, region.center.lng]} 
                zoom={14} 
                className="h-full w-full"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {merchants.map((merchant) => (
                  <Marker 
                    key={merchant.id} 
                    position={[merchant.location.lat, merchant.location.lng]} 
                    icon={merchantIcon}
                    eventHandlers={{
                      click: () => {
                        // We use the popup instead of instant select for better map UX
                      }
                    }}
                  >
                    <Popup className="merchant-popup">
                      <div className="p-2 min-w-[150px]">
                        <h4 className="font-black text-brand-green uppercase tracking-tighter mb-1">{merchant.name}</h4>
                        <p className="text-[8px] font-bold text-gray-500 uppercase mb-2">{merchant.category}</p>
                        <button 
                          onClick={() => setSelectedMerchant(merchant)}
                          className="w-full py-2 bg-brand-orange text-white rounded-lg text-[8px] font-black uppercase tracking-widest"
                        >
                          Ver Menú
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </motion.div>
          )
        ) : (
          <motion.div 
            key="products-grid"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  region={region} 
                  onAdd={() => handleAddToCart(product)} 
                />
              ))}
            </div>
            
            {loading && (
              <div className="flex justify-center py-8">
                 <div className="w-8 h-8 border-3 border-brand-orange border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MerchantCard = ({ merchant, onClick }: { merchant: Merchant, onClick: () => void }) => (
  <motion.button
    whileHover={{ y: -8 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all text-left flex flex-col group h-full"
  >
    <div className="h-48 relative overflow-hidden">
      <img 
        src={merchant.image} 
        alt={merchant.name} 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
      />
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl text-[10px] font-black tracking-widest text-brand-green shadow-sm uppercase">
        {merchant.category}
      </div>
      <div className="absolute bottom-4 right-4 bg-brand-orange text-white px-3 py-1.5 rounded-xl text-[10px] font-black tracking-widest shadow-lg flex items-center gap-1">
        <Star className="w-3 h-3 fill-white" />
        {merchant.rating}
      </div>
    </div>
    
    <div className="p-6 flex-1 flex flex-col">
      <h3 className="text-xl font-black text-brand-green group-hover:text-brand-orange transition-colors uppercase tracking-tighter mb-2">
        {merchant.name}
      </h3>
      <p className="text-gray-500 text-xs font-medium mb-4 line-clamp-2">
        {merchant.description}
      </p>
      
      <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{merchant.deliveryTime}</span>
        </div>
        <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-brand-orange group-hover:text-white transition-colors">
          <ChevronRight className="w-5 h-5" />
        </div>
      </div>
    </div>
  </motion.button>
);

const ProductCard = ({ product, region, onAdd }: { product: Product, region: any, onAdd: () => void }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group p-4"
  >
    <div className="h-40 bg-gray-50 rounded-2xl relative overflow-hidden mb-4 p-4 flex items-center justify-center">
      <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-xl group-hover:scale-110 transition-transform duration-500" />
      <div className="absolute top-2 right-2 bg-white/80 backdrop-blur px-2 py-1 rounded-lg text-[8px] font-black tracking-widest text-brand-green shadow-sm uppercase">
        {product.category}
      </div>
    </div>
    
    <div className="space-y-1 mb-4 text-left">
      <h4 className="font-black text-brand-green uppercase tracking-tight truncate">{product.name}</h4>
      <p className="text-[10px] text-gray-400 font-medium line-clamp-2 leading-relaxed">{product.description}</p>
    </div>

    <div className="flex items-center justify-between">
      <span className="text-lg font-black text-brand-green">
        {formatCurrency(product.basePrice, region.currency, region.symbol, region.locale)}
      </span>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onAdd}
        className="p-2.5 bg-brand-green text-white rounded-xl shadow-lg shadow-green-100 hover:bg-brand-orange transition-colors"
      >
        <ShoppingCart className="w-5 h-5" />
      </motion.button>
    </div>
  </motion.div>
);
