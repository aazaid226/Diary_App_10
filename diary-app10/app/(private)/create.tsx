import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { clearDiaryError, runDiary } from "../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import {
  ActionButton,
  ErrorBanner,
  Field,
  MoodPicker,
  ScreenScroll,
  todayIsoDate,
} from "../../src/ui";

export default function CreateDiaryScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { busy, error } = useAppSelector((state) => state.diary);

  const [title, setTitle] = useState("");
  const [diaryDate, setDiaryDate] = useState(todayIsoDate());
  const [mood, setMood] = useState("Senang");
  const [body, setBody] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleSave() {
    if (!title.trim() || !diaryDate.trim() || !body.trim()) {
      setLocalError("Judul, tanggal, dan isi diary wajib diisi");
      return;
    }

    setLocalError(null);
    dispatch(clearDiaryError());

    const result = await dispatch(
      runDiary({
        type: "create",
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

  return (
    <ScreenScroll>
      <ErrorBanner message={localError ?? error} />

      <Field
        label="Judul"
        value={title}
        onChangeText={setTitle}
        placeholder="Judul catatan hari ini"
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

      <ActionButton title="Simpan Diary" onPress={handleSave} loading={busy} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  textArea: {
    minHeight: 140,
  },
});
