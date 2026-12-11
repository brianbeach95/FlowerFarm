import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function sendOrderNotification(
  flowerName: string,
  quantity: number,
  farmName: string
) {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("orders", {
      name: "Order Notifications",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  let { status } = await Notifications.getPermissionsAsync();

  if (status !== "granted") {
    const permission = await Notifications.requestPermissionsAsync();
    status = permission.status;
  }

  if (status !== "granted") {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Order Placed Successfully!",
      body: `Your order for ${quantity} × ${flowerName} has been submitted to ${farmName}.`,
      sound: "default",
    },
    trigger:
      Platform.OS === "android"
        ? { channelId: "orders" }
        : null,
  });
}