import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Provider } from "react-redux";
import { api, type User } from "../src/api";
import { signedIn, signedOut } from "../src/authSlice";
import { clearToken, loadToken } from "../src/session";
import { store, useAppDispatch, useAppSelector } from "../src/store";
import { colors } from "../src/ui";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppNavigator() {
  const dispatch = useAppDispatch();
  const { ready, token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const storedToken = await loadToken();
        if (!storedToken) {
          if (active) dispatch(signedOut());
          return;
        }

        const res = await api<{ user: User }>("/api/auth/me", {
          token: storedToken,
        });
        if (active) {
          dispatch(signedIn({ token: storedToken, user: res.user }));
        }
      } catch {
        await clearToken();
        if (active) dispatch(signedOut());
      } finally {
        SplashScreen.hideAsync().catch(() => {});
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [dispatch]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memeriksa sesi...</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(private)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
