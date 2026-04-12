import React from "react";
import {
    ActivityIndicator,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextStyle,
    ViewStyle,
} from "react-native";
import { theme } from "../theme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  isLoading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const getBackgroundColor = () => {
    if (disabled) return theme.colors.border;
    switch (variant) {
      case "primary":
        return theme.colors.primary;
      case "secondary":
        return "#E8F2FF";
      case "danger":
        return theme.colors.danger;
      default:
        return theme.colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.colors.textSecondary;
    if (variant === "secondary") return theme.colors.primary;
    return "#FFFFFF";
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: getBackgroundColor() },
        variant === "secondary" && styles.secondaryBorder,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
        Platform.OS === "web" ? { cursor: "pointer" as any } : {},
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
  container: {
    paddingVertical: theme.spacing.m,
    paddingHorizontal: theme.spacing.l,
    borderRadius: theme.borderRadius,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    minHeight: 50,
    ...theme.shadows.subtle,
  },
  secondaryBorder: { borderWidth: 1.5, borderColor: "#9CC5FF" },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.65 },
  text: { fontSize: 16, fontWeight: "600", letterSpacing: 0.5 },
});
