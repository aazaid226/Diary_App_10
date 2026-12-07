import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, ApiError, type Diary } from "../../../src/api";
import { signedOut } from "../../../src/authSlice";
import { clearDiaryError, runDiary } from "../../../src/diarySlice";
import { clearToken } from "../../../src/session";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import {
  ActionButton,
  ErrorBanner,
  Field,
  MoodPicker,
  ScreenScroll,
  colors,
} from "../../../src/ui";

export default function EditDiaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const diaryId = Number(id);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const { busy, error } = useAppSelector((state) => state.diary);
  const cached = useAppSelector((state) =>
    state.diary.entries.find((item) => item.id === diaryId)
  );

  const [title, setTitle] = useState(cached?.title ?? "");
  const [diaryDate, setDiaryDate] = useState(cached?.diary_date?.slice(0, 10) ?? "");
  const [mood, setMood] = useState(cached?.mood ?? "Netral");
  const [body, setBody] = useState(cached?.body ?? "");
  const [loading, setLoading] = useState(!cached);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDiary() {
      if (cached || !token || !Number.isInteger(diaryId) || diaryId <= 0) {
        setLoading(false);
        return;
      }

      try {
        const res = await api<{ diary: Diary }>(`/api/diaries/${diaryId}`, { token });
        if (active) {
          setTitle(res.diary.title);
          setDiaryDate(res.diary.diary_date.slice(0, 10));
          setMood(res.diary.mood || "Netral");
          setBody(res.diary.body);
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          await clearToken();
          dispatch(signedOut());
          return;
        }
        if (active) {
          setLocalError(err instanceof Error ? err.message : "Gagal memuat diary");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDiary();
    return () => {
      active = false;
    };
  }, [cached, diaryId, dispatch, token]);

  async function handleUpdate() {
    if (!title.trim() || !diaryDate.trim() || !body.trim()) {
      setLocalError("Judul, tanggal, dan isi diary wajib diisi");
      return;
    }

    setLocalError(null);
    dispatch(clearDiaryError());

    const result = await dispatch(
      runDiary({
        type: "update",
        id: diaryId,
        payload: {
          title: title.trim(),
          diary_date: diaryDate.trim(),
          body: body.trim(),
          mood,
        },
      })
    );

    if (runDiary.fulfilled.match(result)) {
      router.back();
    }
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
      <ErrorBanner message={localError ?? error} />

      <Field
        label="Judul"
        value={title}
        onChangeText={setTitle}
        placeholder="Judul catatan"
      />

      <Field
        label="Tanggal (YYYY-MM-DD)"
        value={diaryDate}
        onChangeText={setDiaryDate}
        placeholder="2026-12-07"
      />

      <MoodPicker value={mood} onChange={setMood} />

      <Field
        label="Isi Diary"
        value={body}
        onChangeText={setBody}
        placeholder="Tulis ceritamu di sini..."
        multiline
        numberOfLines={6}
        textAlignVertical="top"
        style={styles.textArea}
      />

      <ActionButton title="Simpan Perubahan" onPress={handleUpdate} loading={busy} />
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
  textArea: {
    minHeight: 140,
  },
});
