import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

if (typeof Notifications.setNotificationHandler === "function") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function hasPushGranted(perm: unknown): boolean {
  const p = perm as { granted?: boolean; status?: string; ios?: { status?: number } } | null | undefined;
  return Boolean(p?.granted || p?.status === "granted" || p?.ios?.status === 2 || p?.ios?.status === 3);
}

export async function registerForPushNotificationsAsync(): Promise<{
  granted: boolean;
  token: string | null;
  reason?: string;
}> {
  if (Platform.OS === "web") {
    return { granted: false, token: null, reason: "Expo native push is unavailable on web." };
  }

  if (!Device.isDevice) {
    return { granted: false, token: null, reason: "Physical device required for push tokens." };
  }

  const existing = await Notifications.getPermissionsAsync();
  let isGranted = hasPushGranted(existing);

  if (!isGranted) {
    const requested = await Notifications.requestPermissionsAsync();
    isGranted = hasPushGranted(requested);
  }

  if (!isGranted) {
    return { granted: false, token: null, reason: "Notification permission denied." };
  }

  try {
    const tokenResult = await Notifications.getExpoPushTokenAsync();
    return { granted: true, token: tokenResult.data };
  } catch (error: any) {
    return {
      granted: true,
      token: null,
      reason: error?.message || "Push token unavailable in current build configuration.",
    };
  }
}
