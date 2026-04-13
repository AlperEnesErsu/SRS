import { Tabs } from "expo-router";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark ? "#5EEAD4" : "#0F766E",
        tabBarInactiveTintColor: isDark ? "#94A3B8" : "#64748B",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 18,
          height: 64,
          borderRadius: 18,
          borderTopWidth: 0,
          backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 8 : 10,
          shadowColor: isDark ? "#000000" : "#0F172A",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.35 : 0.12,
          shadowRadius: 18,
          elevation: 10,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "800",
          letterSpacing: 0.2,
          lineHeight: 14,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Sayac",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: "İş Emirleri",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="briefcase.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="inventory/index"
        options={{
          title: "Stok",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="shippingbox.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory/[id]"
        options={{
          href: null,
          title: "Parça Detayı",
        }}
      />
      <Tabs.Screen
        name="inventory/requisitions"
        options={{
          href: null,
          title: "Talepler",
        }}
      />
      <Tabs.Screen
        name="procurement/index"
        options={{
          title: "Satın Alma",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="cart.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Ayarlar",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="gearshape.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="procurement/[id]"
        options={{
          href: null,
          title: "Sipariş Detayı",
        }}
      />
    </Tabs>
  );
}
