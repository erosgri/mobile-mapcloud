import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions for iPhone 6/7/8 (375x667)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 667;

// Responsive scaling functions
export const scale = (size) => {
  const scaleWidth = SCREEN_WIDTH / BASE_WIDTH;
  return Math.round(PixelRatio.roundToNearestPixel(size * scaleWidth));
};

export const verticalScale = (size) => {
  const scaleHeight = SCREEN_HEIGHT / BASE_HEIGHT;
  return Math.round(PixelRatio.roundToNearestPixel(size * scaleHeight));
};

export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};

// Touch target minimum sizes (Apple HIG guidelines)
export const TOUCH_TARGETS = {
  MINIMUM: 44, // Minimum touch target size
  RECOMMENDED: 48, // Recommended touch target size
  LARGE: 56, // Large touch target size
};

// Font sizes for different screen densities
export const FONT_SIZES = {
  // Small text
  XS: scale(10),
  SM: scale(12),
  MD: scale(14),
  LG: scale(16),
  XL: scale(18),
  XXL: scale(20),
  XXXL: scale(24),
  
  // Touch-friendly minimums
  TOUCH_MIN: scale(15), // Minimum for touch interfaces
  BUTTON: scale(16), // Button text
  HEADING: scale(20), // Section headings
  TITLE: scale(24), // Screen titles
};

// Spacing system
export const SPACING = {
  XS: scale(4),
  SM: scale(8),
  MD: scale(12),
  LG: scale(16),
  XL: scale(20),
  XXL: scale(24),
  XXXL: scale(32),
};

// Screen dimensions
export const SCREEN_DIMENSIONS = {
  WIDTH: SCREEN_WIDTH,
  HEIGHT: SCREEN_HEIGHT,
  IS_SMALL: SCREEN_WIDTH < 375,
  IS_MEDIUM: SCREEN_WIDTH >= 375 && SCREEN_WIDTH < 414,
  IS_LARGE: SCREEN_WIDTH >= 414,
};

// Device type detection
export const DEVICE_TYPE = {
  IS_PHONE: SCREEN_WIDTH < 768,
  IS_TABLET: SCREEN_WIDTH >= 768,
  IS_LANDSCAPE: SCREEN_WIDTH > SCREEN_HEIGHT,
  IS_PORTRAIT: SCREEN_HEIGHT > SCREEN_WIDTH,
};

export default {
  scale,
  verticalScale,
  moderateScale,
  TOUCH_TARGETS,
  FONT_SIZES,
  SPACING,
  SCREEN_DIMENSIONS,
  DEVICE_TYPE,
};
