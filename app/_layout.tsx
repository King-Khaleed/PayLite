import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/store/useAppStore";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaystackProvider } from "react-native-paystack-webview";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setSession, setAuthLoading, setAppReady, clearAll } = useAppStore();

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(session);
      } catch {
        // Session fetch failed — treat as logged out
        if (!mounted) return;
        setSession(null);
      } finally {
        if (!mounted) return;
        setAuthLoading(false);
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    };

    // Safety net — if init hangs for any reason, unblock after 3 seconds
    const timeout = setTimeout(async () => {
      if (!mounted) return;
      setSession(null);
      setAuthLoading(false);
      setAppReady(true);
      await SplashScreen.hideAsync();
    }, 3000);

    init().then(() => clearTimeout(timeout));

    // Auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setSession(session);
      if (!session) clearAll();
    });

    return () => {
      mounted = false;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaystackProvider
        publicKey={process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY!}
      >
        <StatusBar style="light" backgroundColor="#000000" />
        <Stack initialRouteName="splash" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="splash" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="airtime"
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="data"
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="fund-wallet"
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
        </Stack>
      </PaystackProvider>
    </GestureHandlerRootView>
  );
}
