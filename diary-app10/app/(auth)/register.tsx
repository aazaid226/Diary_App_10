import React, { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../src/api";
import { ActionButton, ErrorBanner, Field, ScreenScroll, colors } from "../../src/ui";

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRegister() {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail) {
      setError("Nama dan email wajib diisi");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: { name: cleanName, email: cleanEmail, password },
      });
      setSuccess("Akun berhasil dibuat. Silakan login.");
      if (Platform.OS === "web") {
        setTimeout(() => router.replace("/login"), 700);
      } else {
        Alert.alert("Berhasil", "Akun berhasil dibuat. Silakan login.", [
          { text: "OK", onPress: () => router.replace("/login") },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenScroll>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <Ionicons name="person-add" size={26} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>Buat Akun</Text>
        <Text style={styles.subtitle}>Daftar untuk mulai menulis diary pribadi</Text>
      </View>

      <ErrorBanner message={error} />

      {success && (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle-outline" size={18} color={colors.successText} />
          <Text style={styles.successText}>{success}</Text>
        </View>
      )}

      <Field
        label="Nama"
        value={name}
        onChangeText={setName}
        placeholder="Budi Santoso"
      />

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

      <ActionButton title="Register" onPress={handleRegister} loading={loading} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Sudah punya akun?</Text>
        <Link href="/login" asChild>
          <Pressable>
            <Text style={styles.footerLink}>Kembali ke Login</Text>
          </Pressable>
        </Link>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 12,
    gap: 8,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: "center",
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.successBg,
    borderRadius: 10,
    padding: 12,
  },
  successText: {
    color: colors.successText,
    fontSize: 14,
    flex: 1,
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
