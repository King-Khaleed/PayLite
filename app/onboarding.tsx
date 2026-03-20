import { router } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

const SLIDES = [
  {
    id: "1",
    icon: "⚡",
    title: "Instant Airtime\n& Data",
    subtitle:
      "Top up any network in seconds.\nMTN, Airtel, Glo, 9mobile — all covered.",
  },
  {
    id: "2",
    icon: "💰",
    title: "Cheapest Rates\nin Town",
    subtitle: "We charge less so you get more.\nNo hidden fees. Ever.",
  },
  {
    id: "3",
    icon: "🔒",
    title: "Your Money,\nSafe & Secure",
    subtitle:
      "Bank-grade security on every transaction.\nYour wallet is protected.",
  },
];

export default function Onboarding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const translateX = useSharedValue(0);

  const goToNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const next = activeIndex + 1;
      translateX.value = withTiming(-next * width, { duration: 350 });
      setActiveIndex(next);
    } else {
      router.replace("/(auth)/register");
    }
  };

  const goToLogin = () => router.replace("/(auth)/login");

  const slidesStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      {/* Slides */}
      <View style={styles.slidesContainer}>
        <Animated.View style={[styles.slidesRow, slidesStyle]}>
          {SLIDES.map((slide) => (
            <View key={slide.id} style={styles.slide}>
              <View style={styles.iconBox}>
                <Text style={styles.icon}>{slide.icon}</Text>
              </View>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
            </View>
          ))}
        </Animated.View>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={goToNext}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>
            {activeIndex === SLIDES.length - 1 ? "Create Account" : "Next"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={goToLogin}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryBtnText}>
            Already have an account?{" "}
            <Text style={styles.loginLink}>Log in</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  slidesContainer: {
    flex: 1,
    overflow: "hidden",
  },
  slidesRow: {
    flex: 1,
    flexDirection: "row",
    width: width * SLIDES.length,
  },
  slide: {
    width,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 24,
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#F5C518",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  icon: {
    fontSize: 44,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 16,
    color: "#888888",
    textAlign: "center",
    lineHeight: 26,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 24,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 24,
    backgroundColor: "#F5C518",
  },
  dotInactive: {
    width: 6,
    backgroundColor: "#333333",
  },
  buttons: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 14,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  secondaryBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
  secondaryBtnText: {
    fontSize: 14,
    color: "#666666",
  },
  loginLink: {
    color: "#F5C518",
    fontWeight: "600",
  },
});
