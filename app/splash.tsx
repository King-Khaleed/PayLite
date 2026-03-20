import { useAppStore } from "@/store/useAppStore";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming
} from "react-native-reanimated";

export default function SplashScreen() {
  const { session, isAppReady } = useAppStore();

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.7);
  const taglineOpacity = useSharedValue(0);
  const lineWidth = useSharedValue(0);

  const navigate = () => {
    if (session) {
      router.replace("/(tabs)");
    } else {
      router.replace("/onboarding");
    }
  };

  useEffect(() => {
    // Always navigate after 2.5 seconds regardless of animation
    const timer = setTimeout(() => {
      navigate();
    }, 2500);

    if (!isAppReady) return () => clearTimeout(timer);

    // Run animations
    logoOpacity.value = withTiming(1, { duration: 600 });
    logoScale.value = withTiming(1, { duration: 600 });
    lineWidth.value = withDelay(400, withTiming(80, { duration: 500 }));
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));

    return () => clearTimeout(timer);
  }, [isAppReady]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const lineStyle = useAnimatedStyle(() => ({
    width: lineWidth.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrapper, logoStyle]}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>P</Text>
        </View>
        <Text style={styles.appName}>PayLite</Text>
      </Animated.View>

      <Animated.View style={[styles.line, lineStyle]} />

      <Animated.Text style={[styles.tagline, taglineStyle]}>
        Fast. Cheap. Yours.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  logoWrapper: {
    alignItems: "center",
    gap: 12,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#F5C518",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#F5C518",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },
  logoText: {
    fontSize: 42,
    fontWeight: "800",
    color: "#000000",
  },
  appName: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  line: {
    height: 2,
    backgroundColor: "#F5C518",
    borderRadius: 2,
  },
  tagline: {
    fontSize: 14,
    color: "#888888",
    letterSpacing: 3,
    textTransform: "uppercase",
  },
});
