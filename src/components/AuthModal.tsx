import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { X, Mail, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

type AuthView = 'login' | 'register' | 'forgot-password';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setAuthModalOpen, setUser, country } = useStore();
  const [view, setView] = useState<AuthView>('login');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (view === 'login') {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, password: formData.password })
        });
        
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al iniciar sesión');

        setUser(data);
        toast.success(`Bienvenido de nuevo, ${data.name}`);
        setAuthModalOpen(false);
      } else if (view === 'register') {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email: formData.email, 
            password: formData.password, 
            name: formData.name,
            countryId: country 
          })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al registrarse');

        toast.success('Cuenta creada exitosamente. Por favor inicia sesión.');
        setView('login');
      } else {
        // Forgot password - still mock for now as it requires email service
        await new Promise(resolve => setTimeout(resolve, 1000));
        toast.success('Se ha enviado un enlace de recuperación a tu correo.');
        setAuthModalOpen(false);
      }
    } catch (e: any) {
      toast.error(e.message || 'Ocurrió un error en la autenticación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAuthModalOpen(false)}
            className="absolute inset-0 bg-brand-green/60 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-black text-brand-green uppercase tracking-tighter">
                    {view === 'login' ? 'Bienvenido' : view === 'register' ? 'Únete a PideYa' : 'Recuperar'}
                  </h2>
                  <p className="text-gray-500 font-medium text-sm mt-1">
                    {view === 'login' ? 'Ingresa tus credenciales' : view === 'register' ? 'Crea tu cuenta regional' : 'Ingresa tu correo electrónico'}
                  </p>
                </div>
                <button 
                  onClick={() => setAuthModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {view === 'register' && (
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      placeholder="Nombre completo"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand-orange focus:bg-white transition-all font-medium text-sm outline-none"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="Correo electrónico"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand-orange focus:bg-white transition-all font-medium text-sm outline-none"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                {view !== 'forgot-password' && (
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      required
                      placeholder="Contraseña"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand-orange focus:bg-white transition-all font-medium text-sm outline-none"
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                )}

                {view === 'login' && (
                  <div className="text-right">
                    <button 
                      type="button"
                      onClick={() => setView('forgot-password')}
                      className="text-xs font-bold text-brand-orange hover:text-brand-green uppercase tracking-widest"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  className="w-full bg-brand-green text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-brand-orange transition-colors shadow-lg disabled:opacity-50"
                >
                  {loading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                      <ShieldCheck className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    <>
                      <span>{view === 'login' ? 'Entrar' : view === 'register' ? 'Registrarme' : 'Enviar Enlace'}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                <p className="text-gray-500 text-sm font-medium">
                  {view === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
                  <button 
                    onClick={() => setView(view === 'login' ? 'register' : 'login')}
                    className="ml-2 font-black text-brand-orange uppercase tracking-tighter hover:underline"
                  >
                    {view === 'login' ? 'Regístrate aquí' : 'Inicia sesión'}
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
