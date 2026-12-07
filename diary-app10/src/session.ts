import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "diary_app10_token";

// Di Web, token hanya disimpan di RAM agar reload memerlukan login ulang.
let webMemoryToken: string | null = null;

export async function loadToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return webMemoryToken;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    webMemoryToken = token;
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  if (Platform.OS === "web") {
    webMemoryToken = null;
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
