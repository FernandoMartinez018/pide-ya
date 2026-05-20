import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CountryCode, CartItem, REGIONS, User, Order, Merchant } from './types';
import i18n from './i18n';

interface GlobalState {
  // User Auth
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;

  // Regional State
  country: CountryCode;
  setCountry: (code: CountryCode) => void;
  
  // Cart State
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  
  // UI State
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  checkoutStep: 'address' | 'payment' | 'success';
  setCheckoutStep: (step: 'address' | 'payment' | 'success') => void;

  // Orders State
  orders: Order[];
  addOrder: (order: Order) => void;

  // Merchant State
  selectedMerchant: Merchant | null;
  setSelectedMerchant: (merchant: Merchant | null) => void;
}

export const useStore = create<GlobalState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      isAuthModalOpen: false,
      setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),

      country: 'COL',
      setCountry: (code) => {
        set({ country: code });
        // Synchronize i18n
        const langMap: Record<CountryCode, string> = {
          COL: 'es',
          POR: 'pt',
          USA: 'en',
          CHN: 'zh',
          RUS: 'ru'
        };
        i18n.changeLanguage(langMap[code]);
      },
      
      cart: [],
      addToCart: (item) => set((state) => {
        const existing = state.cart.find((i) => i.productId === item.productId);
        if (existing) {
          return {
            cart: state.cart.map((i) => 
              i.productId === item.productId 
                ? { ...i, quantity: i.quantity + item.quantity } 
                : i
            )
          };
        }
        return { cart: [...state.cart, item] };
      }),
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter((i) => i.productId !== productId)
      })),
      clearCart: () => set({ cart: [] }),
      
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
      isCheckoutOpen: false,
      setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
      checkoutStep: 'address',
      setCheckoutStep: (step) => set({ checkoutStep: step }),

      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),

      selectedMerchant: null,
      setSelectedMerchant: (merchant) => set({ selectedMerchant: merchant }),
    }),
    {
      name: 'global-drop-storage',
    }
  )
);
