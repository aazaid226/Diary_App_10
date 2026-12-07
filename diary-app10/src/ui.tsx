import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Diary } from "./api";

export const colors = {
  bg: "#0F172A",
  surface: "#1E293B",
  surfaceSoft: "#263449",
  border: "#334155",
  primary: "#2563EB",
  primaryPressed: "#1D4ED8",
  danger: "#DC2626",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
  accentSoft: "#DBEAFE",
  accentText: "#1E40AF",
  errorBg: "#450A0A",
  errorBorder: "#991B1B",
  errorText: "#FCA5A5",
  successBg: "#052E16",
  successText: "#86EFAC",
};

export const MOODS = ["Senang", "Tenang", "Fokus", "Lelah", "Sedih", "Netral"] as const;

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDiaryDate(dateStr: string): string {
  const clean = dateStr.slice(0, 10);
  const [y, m, d] = clean.split("-");
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

export function ScreenScroll({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.innerContainer}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  passwordToggle?: boolean;
}

export function Field({ label, passwordToggle = false, style, ...rest }: FieldProps) {
  const [hidden, setHidden] = useState(passwordToggle);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          secureTextEntry={passwordToggle ? hidden : rest.secureTextEntry}
          style={[styles.input, passwordToggle && styles.inputWithIcon, style]}
          {...rest}
        />
        {passwordToggle && (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityLabel={hidden ? "Tampilkan password" : "Sembunyikan password"}
            style={styles.eyeButton}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
}

export function ActionButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
}: ButtonProps) {
  const bg =
    variant === "danger"
      ? colors.danger
      : variant === "secondary"
      ? colors.surfaceSoft
      : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && !loading && styles.buttonPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox}>
      <Ionicons name="alert-circle-outline" size={18} color={colors.errorText} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function MoodPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (mood: string) => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>Mood</Text>
      <View style={styles.moodWrap}>
        {MOODS.map((m) => {
          const active = value === m;
          return (
            <Pressable
              key={m}
              onPress={() => onChange(m)}
              style={[styles.moodChip, active && styles.moodChipActive]}
            >
              <Text style={[styles.moodText, active && styles.moodTextActive]}>{m}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function DiaryCard({
  diary,
  onPress,
}: {
  diary: Diary;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardDate}>{formatDiaryDate(diary.diary_date)}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{diary.mood || "Netral"}</Text>
        </View>
      </View>
      <Text style={styles.cardTitle} numberOfLines={1}>
        {diary.title}
      </Text>
      <Text style={styles.cardBody} numberOfLines={2}>
        {diary.body}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  innerContainer: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    gap: 14,
  },
  fieldGroup: { gap: 6 },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  inputRow: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
  },
  inputWithIcon: {
    paddingRight: 44,
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    padding: 4,
  },
  button: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonPressed: { opacity: 0.88 },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    color: colors.errorText,
    fontSize: 14,
    flex: 1,
  },
  moodWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  moodChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  moodChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  moodText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  moodTextActive: {
    color: "#FFFFFF",
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardDate: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    color: colors.accentText,
    fontSize: 12,
    fontWeight: "700",
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  cardBody: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
