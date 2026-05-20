import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { REGIONS, CountryCode } from '../types';
import { Globe, MapPin, ShoppingCart, User as UserIcon } from 'lucide-react';
import { cn } from '../lib/utils';

export const RegionalSelector: React.FC = () => {
  const { country, setCountry, cart, setCartOpen, user, setUser, setAuthModalOpen } = useStore();
  const region = REGIONS[country];
  const [isLoading, setIsLoading] = React.useState(false);

  const handleCountryChange = (code: CountryCode) => {
    setIsLoading(true);
    setCountry(code);
    setTimeout(() => setIsLoading(false), 500);
  };

  return (
    <div className="bg-white border-b border-gray-100 p-4 sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/90">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0.8, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-10 h-10 bg-brand-orange rounded-xl flex items-center justify-center text-white shadow-lg"
          >
            <Globe className="w-6 h-6" />
          </motion.div>
          <div className="hidden sm:block cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <h1 className="font-black text-2xl tracking-tighter text-brand-green uppercase leading-none">PideYa</h1>
            <div className="flex items-center gap-1.5 text-[10px] text-brand-orange font-black bg-orange-50 px-2 py-0.5 rounded-full mt-1 uppercase tracking-wider">
              <MapPin className="w-3 h-3" />
              <span>{region.name} • {region.currency}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex bg-gray-100 p-1 rounded-xl">
            {(Object.keys(REGIONS) as CountryCode[]).map((code) => (
              <button
                key={code}
                onClick={() => handleCountryChange(code)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[10px] font-black transition-all duration-200",
                  country === code
                    ? "bg-white text-brand-orange shadow-md scale-105"
                    : "text-gray-400 hover:text-gray-700 hover:bg-gray-200"
                )}
              >
                {code}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => user ? setUser(null) : setAuthModalOpen(true)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                user 
                  ? "bg-brand-green text-white hover:bg-red-500" 
                  : "bg-gray-100 text-gray-600 hover:bg-brand-orange hover:text-white"
              )}
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{user ? (user.name.split(' ')[0] + ' (Salir)') : 'Ingresar'}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 bg-gray-100 rounded-xl hover:bg-orange-50 hover:text-brand-orange transition-all group"
            >
              <ShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-brand-orange" />
              <AnimatePresence>
                {cart.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-brand-orange text-white border-2 border-white rounded-full text-[10px] font-black flex items-center justify-center"
                  >
                    {cart.reduce((a, b) => a + b.quantity, 0)}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

