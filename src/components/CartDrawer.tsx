import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { formatCurrency, cn } from '../lib/utils';
import { Trash2, ShoppingBag, X, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { REGIONS } from '../types';
import { toast } from 'sonner';

export const CartDrawer: React.FC = () => {
  const { cart, removeFromCart, isCartOpen, setCartOpen, country, clearCart, setCheckoutOpen, setCheckoutStep } = useStore();
  const { t } = useTranslation();
  const region = REGIONS[country];

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = total * region.taxRate;
  const grandTotal = total + tax;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCartOpen(false);
    setCheckoutStep('address');
    setCheckoutOpen(true);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-brand-green/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-6 h-6 text-brand-orange" />
                <h2 className="text-xl font-black text-brand-green uppercase tracking-tighter">Mi Carrito</h2>
              </div>
              <button 
                onClick={() => setCartOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <ShoppingBag className="w-16 h-16 mb-4 text-brand-green" />
                  <p className="font-black text-brand-green uppercase tracking-widest text-xs">Tu carrito está vacío</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="flex gap-4 group">
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-brand-green group-hover:text-brand-orange transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-sm text-gray-500 mb-2 font-medium">Cantidad: {item.quantity}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-black text-gray-900">
                           {formatCurrency(item.price * item.quantity, region.currency, region.symbol, region.locale)}
                        </span>
                        <button 
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-bold tracking-tight uppercase text-[10px]">Subtotal</span>
                    <span className="font-bold text-gray-900">
                       {formatCurrency(total, region.currency, region.symbol, region.locale)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-bold tracking-tight uppercase text-[10px]">Impuestos ({region.taxRate * 100}%)</span>
                    <span className="font-bold text-gray-900">
                       {formatCurrency(tax, region.currency, region.symbol, region.locale)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg border-t border-gray-200 pt-2 mt-2">
                    <span className="font-black text-brand-green uppercase tracking-tighter">Total</span>
                    <span className="font-black text-brand-orange">
                       {formatCurrency(grandTotal, region.currency, region.symbol, region.locale)}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckout}
                  className="w-full bg-brand-green text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-brand-orange transition-colors shadow-xl"
                >
                  <CreditCard className="w-5 h-5" />
                  {t('checkout')}
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
