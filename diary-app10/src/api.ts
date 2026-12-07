import { Platform } from "react-native";

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Diary {
  id: number;
  user_id: number;
  title: string;
  diary_date: string;
  body: string;
  mood: string;
  created_at?: string;
  updated_at?: string;
}

export interface DiaryInput {
  title: string;
  diary_date: string;
  body: string;
  mood: string;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  if (Platform.OS === "web") {
    return "http://localhost:3000";
  }
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  token?: string | null;
  body?: unknown;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", token, body } = options;
  const base = getApiBaseUrl();

  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data.message === "string"
        ? data.message
        : `Permintaan gagal (${response.status})`;
    throw new ApiError(response.status, message);
  }

  return data as T;
}
