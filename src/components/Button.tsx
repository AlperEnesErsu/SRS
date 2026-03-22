import React from 'react';
import { Platform, Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({ title, onPress, variant = 'primary', isLoading = false, disabled = false, style, textStyle }) => {
  const getBackgroundColor = () => {
    if (disabled) return theme.colors.border;
    switch (variant) {
      case 'primary': return theme.colors.primary;
      case 'secondary': return 'transparent';
      case 'danger': return theme.colors.danger;
      default: return theme.colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.colors.textSecondary;
    if (variant === 'secondary') return theme.colors.primary;
    return '#FFFFFF';
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      
      style={[
        styles.container,
        { backgroundColor: getBackgroundColor() },
        variant === 'secondary' && styles.secondaryBorder,
        style,
        Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }, textStyle]}>      
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: theme.spacing.m, paddingHorizontal: theme.spacing.l, borderRadius: theme.borderRadius, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', ...theme.shadows.subtle },   
  secondaryBorder: { borderWidth: 1.5, borderColor: theme.colors.primary },     
  text: { fontSize: 16, fontWeight: '600', letterSpacing: 0.5 },
});
