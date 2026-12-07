import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, ApiError, type Diary } from "../../../src/api";
import { signedOut } from "../../../src/authSlice";
import { runDiary } from "../../../src/diarySlice";
import { clearToken } from "../../../src/session";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import {
  ActionButton,
  ErrorBanner,
  ScreenScroll,
  colors,
  formatDiaryDate,
} from "../../../src/ui";

export default function DetailDiaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const diaryId = Number(id);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const busy = useAppSelector((state) => state.diary.busy);
  const cached = useAppSelector((state) =>
    state.diary.entries.find((item) => item.id === diaryId)
  );

  const [diary, setDiary] = useState<Diary | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cached) {
      setDiary(cached);
    }
  }, [cached]);

  useEffect(() => {
    let active = true;

    async function fetchDetail() {
      if (!token || !Number.isInteger(diaryId) || diaryId <= 0) {
        setLoading(false);
        setError("ID diary tidak valid");
        return;
      }

      try {
        const res = await api<{ diary: Diary }>(`/api/diaries/${diaryId}`, { token });
        if (active) {
          setDiary(res.diary);
          setError(null);
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          await clearToken();
          dispatch(signedOut());
          return;
        }
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat diary");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      active = false;
    };
  }, [diaryId, dispatch, token]);

  async function executeDelete() {
    const result = await dispatch(runDiary({ type: "delete", id: diaryId }));
    if (runDiary.fulfilled.match(result)) {
      router.replace("/");
    }
  }

  function confirmDelete() {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm("Hapus diary ini?")) {
        executeDelete();
      }
      return;
    }

    Alert.alert("Hapus Diary", "Yakin ingin menghapus catatan ini?", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: executeDelete },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenScroll>
      <ErrorBanner message={error} />

      {diary ? (
        <View style={styles.card}>
          <View style={styles.metaRow}>
            <Text style={styles.date}>{formatDiaryDate(diary.diary_date)}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{diary.mood || "Netral"}</Text>
            </View>
          </View>

          <Text style={styles.title}>{diary.title}</Text>
          <Text style={styles.body}>{diary.body}</Text>
        </View>
      ) : null}

      {diary && (
        <View style={styles.actions}>
          <ActionButton
            title="Edit Diary"
            onPress={() => router.push(`/edit/${diary.id}`)}
            disabled={busy}
          />
          <ActionButton
            title="Hapus Diary"
            variant="danger"
            onPress={confirmDelete}
            loading={busy}
          />
        </View>
      )}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 18,
    gap: 12,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.accentText,
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
  },
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
});
