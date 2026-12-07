import React, { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { signedOut } from "../../src/authSlice";
import { runDiary } from "../../src/diarySlice";
import { clearToken } from "../../src/session";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { DiaryCard, ErrorBanner, colors } from "../../src/ui";

export default function DiaryListScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { entries, busy, error } = useAppSelector((state) => state.diary);

  useEffect(() => {
    dispatch(runDiary({ type: "list" }));
  }, [dispatch]);

  async function handleLogout() {
    await clearToken();
    dispatch(signedOut());
  }

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.userBar}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name ?? "Pengguna"}</Text>
            <Text style={styles.userEmail}>{user?.email ?? ""}</Text>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        <ErrorBanner message={error} />

        {busy && entries.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={entries}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={busy}
                onRefresh={() => {
                  void dispatch(runDiary({ type: "list" }));
                }}
                tintColor={colors.primary}
              />
            }
            renderItem={({ item }) => (
              <DiaryCard
                diary={item}
                onPress={() => router.push(`/detail/${item.id}`)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="book-outline" size={40} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada diary</Text>
                <Text style={styles.emptySub}>
                  Tekan tombol + di bawah untuk menulis catatan pribadi pertama Anda.
                </Text>
              </View>
            }
          />
        )}
      </View>

      <Pressable
        onPress={() => router.push("/create")}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        accessibilityLabel="Tulis diary baru"
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    padding: 16,
    gap: 12,
  },
  userBar: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  userEmail: {
    color: colors.textMuted,
    fontSize: 13,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  listContent: {
    gap: 12,
    paddingBottom: 90,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  emptySub: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: "center",
    maxWidth: 280,
  },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  fabPressed: {
    opacity: 0.85,
  },
});
