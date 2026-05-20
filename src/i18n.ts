import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: "Welcome to GlobalDrop",
      tagline: "Your global delivery partner",
      checkout: "Checkout",
      orders: "My Orders",
      tracking: "Tracking",
      analytics: "Global Analytics",
      select_country: "Select Country",
      add_to_cart: "Add to Cart",
    }
  },
  es: {
    translation: {
      welcome: "Bienvenido a GlobalDrop",
      tagline: "Tu socio de entrega global",
      checkout: "Pagar",
      orders: "Mis Pedidos",
      tracking: "Seguimiento",
      analytics: "Analítica Global",
      select_country: "Seleccionar País",
      add_to_cart: "Agregar al Carrito",
    }
  },
  pt: {
    translation: {
      welcome: "Bem-vindo ao GlobalDrop",
      tagline: "O seu parceiro de entrega global",
      checkout: "Finalizar Compra",
      orders: "Os Meus Pedidos",
      tracking: "Rastreio",
      analytics: "Analítica Global",
      select_country: "Selecionar País",
      add_to_cart: "Adicionar ao Carrinho",
    }
  },
  zh: {
    translation: {
      welcome: "欢迎来到 GlobalDrop",
      tagline: "您的全球交付伙伴",
      checkout: "结账",
      orders: "我的订单",
      tracking: "订单追踪",
      analytics: "全球分析",
      select_country: "选择国家",
      add_to_cart: "加入购物车",
    }
  },
  ru: {
    translation: {
      welcome: "Добро пожаловать в GlobalDrop",
      tagline: "Ваш глобальный партнер по доставке",
      checkout: "Оформить заказ",
      orders: "Мои заказы",
      tracking: "Отслеживание",
      analytics: "Глобальная аналитика",
      select_country: "Выберите страну",
      add_to_cart: "Добавить в корзину",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
