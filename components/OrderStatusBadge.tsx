import { View, Text, StyleSheet } from "react-native";
import type { OrderStatus } from "../types/Order";
import { spacing, typography, radius } from "../theme/theme";

type Props = {
  status: OrderStatus;
};

const statusColors = {
  Pending: {
    background: "#FEF3C7",
    text: "#92400E",
  },
  Confirmed: {
    background: "#DBEAFE",
    text: "#1D4ED8",
  },
  "Ready for Pickup": {
    background: "#F5DEE2",
    text: "#943D50",
  },
  Completed: {
    background: "#E2EDE3",
    text: "#2D5A3D",
  },
};

export default function OrderStatusBadge({ status }: Props) {
  const statusColor = statusColors[status] ?? {
    background: "#E5E7EB",
    text: "#374151",
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: statusColor.background },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          { color: statusColor.text },
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: typography.caption,
    fontWeight: "600",
  },
});