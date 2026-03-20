import { Tabs } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

function TabIcon({
  label,
  focused,
  activeIcon,
  inactiveIcon,
}: {
  label: string;
  focused: boolean;
  activeIcon: string;
  inactiveIcon: string;
}) {
  return (
    <View style={[styles.tabItem, focused && styles.tabItemFocused]}>
      <Text style={styles.tabIcon}>{focused ? activeIcon : inactiveIcon}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
      initialRouteName="index"
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              label="Home"
              focused={focused}
              activeIcon="⬛"
              inactiveIcon="⬜"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              label="History"
              focused={focused}
              activeIcon="▣"
              inactiveIcon="▢"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              label="Account"
              focused={focused}
              activeIcon="◉"
              inactiveIcon="○"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#0A0A0A",
    borderTopWidth: 1,
    borderTopColor: "#1A1A1A",
    height: 72,
    paddingBottom: 0,
    paddingTop: 0,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 4,
    minWidth: 70,
  },
  tabItemFocused: {
    backgroundColor: "#1A1A00",
  },
  tabIcon: {
    fontSize: 18,
    color: "#F5C518",
  },
  tabLabel: {
    fontSize: 11,
    color: "#555555",
    fontWeight: "500",
  },
  tabLabelFocused: {
    color: "#F5C518",
    fontWeight: "700",
  },
});
