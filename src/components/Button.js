import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}) => {
  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[`button_${variant}`], styles[`button_${size}`]];
    
    if (disabled || loading) {
      baseStyle.push(styles.buttonDisabled);
    }
    
    if (style) {
      baseStyle.push(style);
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.text, styles[`text_${variant}`], styles[`text_${size}`]];
    
    if (disabled || loading) {
      baseStyle.push(styles.textDisabled);
    }
    
    if (textStyle) {
      baseStyle.push(textStyle);
    }
    
    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#fff' : '#2196F3'}
          size="small"
        />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  button_primary: {
    backgroundColor: '#2196F3',
  },
  button_secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button_danger: {
    backgroundColor: '#f44336',
  },
  button_success: {
    backgroundColor: '#4CAF50',
  },
  button_small: {
    paddingHorizontal: 16,
    paddingVertical: 10, // Aumentado de 8 para 10
    minHeight: 40, // Altura mínima para touch
  },
  button_medium: {
    paddingHorizontal: 24,
    paddingVertical: 14, // Aumentado de 12 para 14
    minHeight: 44, // Altura mínima para touch
  },
  button_large: {
    paddingHorizontal: 32,
    paddingVertical: 18, // Aumentado de 16 para 18
    minHeight: 48, // Altura mínima para touch
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  text: {
    fontWeight: '600',
  },
  text_primary: {
    color: '#fff',
  },
  text_secondary: {
    color: '#2196F3',
  },
  text_outline: {
    color: '#666',
  },
  text_danger: {
    color: '#fff',
  },
  text_success: {
    color: '#fff',
  },
  text_small: {
    fontSize: 15, // Aumentado de 14 para 15
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 18,
  },
  textDisabled: {
    opacity: 0.6,
  },
});

export default Button;
