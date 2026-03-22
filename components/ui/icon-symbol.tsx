// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolViewProps, SymbolWeight } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Partial<
  Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>
>;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "briefcase.fill": "work",
  "shippingbox.fill": "inventory-2",
  "cart.fill": "shopping-cart",
  "cart.fill.badge.plus": "add-shopping-cart",
  "cart.badge.plus": "add-shopping-cart",
  magnifyingglass: "search",
  "qrcode.viewfinder": "qr-code-scanner",
  "camera.fill": "photo-camera",
  "exclamationmark.triangle.fill": "warning",
  "wifi.slash": "wifi-off",
  "checkmark.circle.fill": "check-circle",
  "clock.fill": "schedule",
  checkmark: "check",
  xmark: "close",
  plus: "add",
  minus: "remove",
  circle: "radio-button-unchecked",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const mappedIcon = MAPPING[name] ?? "help-outline";
  return (
    <MaterialIcons color={color} size={size} name={mappedIcon} style={style} />
  );
}
