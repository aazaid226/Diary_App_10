import { Stack } from "expo-router";
import { colors } from "../../src/ui";

export default function PrivateLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Diary Pribadi" }} />
      <Stack.Screen name="create" options={{ title: "Tulis Diary" }} />
      <Stack.Screen name="detail/[id]" options={{ title: "Detail Diary" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit Diary" }} />
    </Stack>
  );
}
