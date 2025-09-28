// Configurações do aplicativo
export const APP_CONFIG = {
  // Configurações da API
  API: {
    BASE_URL: 'https://api.mapcloud.com.br', // Substitua pela URL real da sua API
    TIMEOUT: 30000, // 30 segundos
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 5000, // 5 segundos
  },

  // Configurações de sincronização
  SYNC: {
    AUTO_SYNC_INTERVAL: 30000, // 30 segundos
    MAX_RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 5000, // 5 segundos
    BATCH_SIZE: 10, // Número máximo de itens para sincronizar por vez
  },

  // Configurações de armazenamento
  STORAGE: {
    MAX_PHOTOS_PER_DELIVERY: 2,
    MAX_PHOTO_SIZE: 5 * 1024 * 1024, // 5MB
    PHOTO_QUALITY: 0.8, // 80% de qualidade
    MAX_OFFLINE_DAYS: 7, // Manter dados offline por 7 dias
  },

  // Configurações de interface
  UI: {
    ANIMATION_DURATION: 300,
    REFRESH_INTERVAL: 60000, // 1 minuto
    TOAST_DURATION: 3000, // 3 segundos
  },

  // Configurações de entrega
  DELIVERY: {
    MIN_PHOTOS_REQUIRED: 2,
    SIGNATURE_REQUIRED: true,
    RATING_REQUIRED: true,
    MAX_NOTES_LENGTH: 500,
  },

  // Configurações de notificação
  NOTIFICATIONS: {
    ENABLED: true,
    SYNC_SUCCESS: true,
    SYNC_ERROR: true,
    DELIVERY_REMINDER: true,
  },

  // Configurações de debug
  DEBUG: {
    ENABLED: __DEV__, // Habilitado apenas em desenvolvimento
    LOG_LEVEL: 'info', // error, warn, info, debug
    MOCK_DATA: true, // Usar dados mockados em desenvolvimento
  },
};

// Configurações de cores do tema
export const THEME_COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#f44336',
  info: '#2196F3',
  background: '#f5f5f5',
  surface: '#ffffff',
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#BDBDBD',
  },
  border: '#E0E0E0',
  shadow: 'rgba(0, 0, 0, 0.1)',
};

// Configurações de tipografia
export const TYPOGRAPHY = {
  h1: { fontSize: 32, fontWeight: '700', lineHeight: 1.2 },
  h2: { fontSize: 28, fontWeight: '600', lineHeight: 1.3 },
  h3: { fontSize: 24, fontWeight: '600', lineHeight: 1.3 },
  h4: { fontSize: 20, fontWeight: '500', lineHeight: 1.4 },
  h5: { fontSize: 18, fontWeight: '500', lineHeight: 1.4 },
  h6: { fontSize: 16, fontWeight: '500', lineHeight: 1.4 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 1.5 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 1.4 },
  button: { fontSize: 16, fontWeight: '600', lineHeight: 1.2 },
};

// Configurações de espaçamento
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Configurações de bordas
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// Configurações de sombra
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6.27,
    elevation: 8,
  },
};

export default APP_CONFIG;
