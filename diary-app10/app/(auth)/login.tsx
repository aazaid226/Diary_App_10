import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, type User } from "../../src/api";
import { signedIn } from "../../src/authSlice";
import { saveToken } from "../../src/session";
import { useAppDispatch } from "../../src/store";
import { ActionButton, ErrorBanner, Field, ScreenScroll, colors } from "../../src/ui";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Email dan password wajib diisi");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: { email: cleanEmail, password },
      });
      await saveToken(res.token);
      dispatch(signedIn({ token: res.token, user: res.user }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenScroll>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed" size={28} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>Diary App</Text>
        <Text style={styles.subtitle}>Masuk untuk mengakses catatan pribadi Anda</Text>
      </View>

      <ErrorBanner message={error} />

      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="budi@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 8 karakter"
        passwordToggle
        autoCapitalize="none"
      />

      <ActionButton title="Login" onPress={handleLogin} loading={loading} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Belum punya akun?</Text>
        <Link href="/register" asChild>
          <Pressable>
            <Text style={styles.footerLink}>Daftar di sini</Text>
          </Pressable>
        </Link>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginTop: 28,
    marginBottom: 12,
    gap: 8,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  footerLink: {
    color: "#60A5FA",
    fontSize: 14,
    fontWeight: "700",
  },
});
