/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useStore } from './store';
import { RegionalSelector } from './components/RegionalSelector';
import { Catalog } from './components/Catalog';
import { AnalyticsBoard } from './components/AnalyticsBoard';
import { TrackingSimulation } from './components/TrackingSimulation';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { CheckoutModal } from './components/CheckoutModal';
import { Toaster } from 'sonner';

export default function App() {
  const { country } = useStore();

  return (
    <div className="min-h-screen bg-white font-sans text-gray-950 selection:bg-orange-100 italic-none">
      <Toaster position="top-center" expand={true} richColors />
      
      {/* Navigation / Regional Selector */}
      <RegionalSelector />

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Auth Modal */}
      <AuthModal />

      {/* Checkout Modal */}
      <CheckoutModal />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto min-h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8">
          <div className="lg:col-span-12">
            <Catalog />
          </div>
        </div>
        
        {/* Global Analytics Section */}
        <AnalyticsBoard />
      </main>

      {/* Real-time Widget Overlay */}
      <TrackingSimulation />

      {/* Aesthetic Footer */}
      <footer className="py-20 px-6 border-t border-gray-100 text-center bg-gray-50/30">
        <div className="max-w-xl mx-auto">
          <h3 className="font-black text-3xl text-brand-green uppercase tracking-tighter mb-2">PideYa</h3>
          <p className="text-gray-500 text-sm mb-8 font-bold uppercase tracking-widest text-[10px]">Logística Global Distribuidos Multi-País.</p>
          
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {['TypeScript', 'React 19', 'Next.js', 'Tailwind', 'Zustand', 'PostgreSQL', 'Stripe'].map(tech => (
              <span key={tech} className="px-3 py-1 bg-white border border-gray-100 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest shadow-sm">
                {tech}
              </span>
            ))}
          </div>

          <p className="text-[10px] font-black text-brand-orange uppercase tracking-[0.4em]">
            SISTEMA OPERATIVO • REGIÓN: {country}
          </p>
        </div>
      </footer>
    </div>
  );
}


