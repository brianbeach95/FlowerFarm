import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import {
  ref,
  onValue,
  query,
  orderByChild,
  equalTo,
  set,
} from "firebase/database";

import { database } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import type { Order, OrderStatus } from "../types/Order";

import OrderStatusBadge from "../components/OrderStatusBadge";
import { colors, spacing, typography, radius } from "../theme/theme";

export default function ManageOrdersScreen() {
  const { user } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingOrderId, setUpdatingOrderId] =
    useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const ordersQuery = query(
      ref(database, "orders"),
      orderByChild("farmerId"),
      equalTo(user.uid)
    );

    const unsubscribe = onValue(
      ordersQuery,
      (snapshot) => {
        const data = snapshot.val();

        if (data) {
          const orderList = Object.entries(data).map(
            ([id, value]) => ({
              ...(value as Omit<Order, "id">),
              id,
            })
          );

          orderList.sort(
            (a, b) => b.createdAt - a.createdAt
          );

          setOrders(orderList);
        } else {
          setOrders([]);
        }

        setError("");
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  function getNextStatus(
    status: OrderStatus
  ): OrderStatus | null {
    switch (status) {
      case "Pending":
        return "Confirmed";
      case "Confirmed":
        return "Ready for Pickup";
      case "Ready for Pickup":
        return "Completed";
      case "Completed":
        return null;
      default:
        return null;
    }
  }

  function handleUpdateStatus(order: Order) {
    const nextStatus = getNextStatus(order.status);

    if (
      !user ||
      order.farmerId !== user.uid ||
      !nextStatus ||
      updatingOrderId
    ) {
      return;
    }

    Alert.alert(
      "Update Order",
      `Change order status to "${nextStatus}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: async () => {
            setUpdatingOrderId(order.id);

            try {
              await set(
                ref(database, `orders/${order.id}/status`),
                nextStatus
              );

              Alert.alert(
                "Success",
                "Order status updated successfully."
              );
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error
                  ? error.message
                  : "Unable to update order."
              );
            } finally {
              setUpdatingOrderId(null);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Unable to load orders: {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.orderCount}>
            {orders.length}{" "}
            {orders.length === 1 ? "order" : "orders"}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>

            <Text style={styles.emptyTitle}>
              No Orders Yet
            </Text>

            <Text style={styles.emptyText}>
              No customer orders have been received.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const nextStatus = getNextStatus(item.status);

          return (
            <View style={styles.card}>
              <Text style={styles.flowerName}>
                {item.flowerName}
              </Text>

              <Text style={styles.customerName}>
                Customer: {item.customerName}
              </Text>

              <View style={styles.statusContainer}>
                <OrderStatusBadge status={item.status} />
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  Quantity
                </Text>

                <Text style={styles.detailValue}>
                  {item.quantity}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  Unit Price
                </Text>

                <Text style={styles.detailValue}>
                  ${item.unitPrice.toFixed(2)}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>
                  Order Total
                </Text>

                <Text style={styles.totalPrice}>
                  ${item.totalPrice.toFixed(2)}
                </Text>
              </View>

              <Text style={styles.orderDate}>
                Ordered:{" "}
                {new Date(item.createdAt).toLocaleString()}
              </Text>

              {nextStatus && (
                <Pressable
                  style={({ pressed }) => [
                    styles.updateButton,
                    pressed && styles.pressed,
                    updatingOrderId !== null &&
                      styles.disabledButton,
                  ]}
                  onPress={() => handleUpdateStatus(item)}
                  disabled={updatingOrderId !== null}
                  accessibilityRole="button"
                >
                  {updatingOrderId === item.id ? (
                    <View style={styles.updatingRow}>
                      <ActivityIndicator
                        color={colors.surface}
                      />

                      <Text style={styles.updateButtonText}>
                        Updating...
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.updateButtonText}>
                      Mark as {nextStatus}
                    </Text>
                  )}
                </Pressable>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  orderCount: {
    fontSize: typography.small,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 1,
  },
  flowerName: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  customerName: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  statusContainer: {
    marginTop: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  detailLabel: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: typography.body,
    color: colors.text,
    fontWeight: "500",
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  totalLabel: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.text,
  },
  totalPrice: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
  },
  orderDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  updateButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  updateButtonText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.surface,
  },
  updatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.75,
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.small,
    color: colors.textSecondary,
    textAlign: "center",
  },
  errorText: {
    fontSize: typography.body,
    color: colors.danger,
    textAlign: "center",
  },
});