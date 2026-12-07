import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, ApiError, type Diary, type DiaryInput } from "./api";
import { signedOut, type AuthState } from "./authSlice";
import { clearToken } from "./session";

export interface DiaryState {
  entries: Diary[];
  busy: boolean;
  error: string | null;
}

const initialState: DiaryState = {
  entries: [],
  busy: false,
  error: null,
};

export type DiaryAction =
  | { type: "list" }
  | { type: "create"; payload: DiaryInput }
  | { type: "update"; id: number; payload: DiaryInput }
  | { type: "delete"; id: number };

export const runDiary = createAsyncThunk<
  Diary[],
  DiaryAction,
  { state: { auth: AuthState }; rejectValue: string }
>("diary/runDiary", async (command, { getState, dispatch, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) {
    return rejectWithValue("Sesi tidak ditemukan");
  }

  try {
    if (command.type === "create") {
      await api("/api/diaries", {
        method: "POST",
        token,
        body: command.payload,
      });
    } else if (command.type === "update") {
      await api(`/api/diaries/${command.id}`, {
        method: "PUT",
        token,
        body: command.payload,
      });
    } else if (command.type === "delete") {
      await api(`/api/diaries/${command.id}`, {
        method: "DELETE",
        token,
      });
    }

    const res = await api<{ diaries: Diary[] }>("/api/diaries", { token });
    return res.diaries;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await clearToken();
      dispatch(signedOut());
      return rejectWithValue("Sesi berakhir, silakan login ulang");
    }
    const message = err instanceof Error ? err.message : "Gagal memproses diary";
    return rejectWithValue(message);
  }
});

const diarySlice = createSlice({
  name: "diary",
  initialState,
  reducers: {
    clearDiaryError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runDiary.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(runDiary.fulfilled, (state, action) => {
        state.busy = false;
        state.entries = action.payload;
      })
      .addCase(runDiary.rejected, (state, action) => {
        state.busy = false;
        state.error = action.payload ?? "Terjadi kesalahan";
      })
      .addCase(signedOut, () => initialState);
  },
});

export const { clearDiaryError } = diarySlice.actions;
export default diarySlice.reducer;
