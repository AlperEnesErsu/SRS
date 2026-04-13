export const colors = {
  primary: "#0F766E",
  primaryDark: "#134E4A",
  background: "#EEF2F7",
  card: "#FFFFFF",
  text: "#0F172A",
  textSecondary: "#64748B",
  success: "#059669",
  danger: "#DC2626",
  warning: "#D97706",
  border: "#D8E0EA",
  surfaceMuted: "#F8FAFC",
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  header: {
    fontSize: 30,
    fontWeight: "700" as const,
    color: colors.text,
  },
  title: {
    fontSize: 22,
    fontWeight: "600" as const,
    color: colors.text,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    color: colors.text,
  },
  caption: {
    fontSize: 14,
    fontWeight: "400" as const,
    color: colors.textSecondary,
  },
};

export const shadows = {
  subtle: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
};

export const theme = {
  colors,
  spacing,
  typography,
  shadows,
  borderRadius: 12,
};
