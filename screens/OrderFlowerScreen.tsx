import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { ref, get, push, set } from "firebase/database";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { database } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../navigation/types";
import { sendOrderNotification } from "../services/notificationService";

import { formStyles } from "../theme/formStyles";
import { colors, spacing, typography, radius } from "../theme/theme";

type Props = NativeStackScreenProps<RootStackParamList, "OrderFlower">;

type Flower = {
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl: string;
};

type Farm = {
  name: string;
  address: string;
};

export default function OrderFlowerScreen({ navigation, route }: Props) {
  const { farmId, flowerId } = route.params;
  const { user, profile } = useAuth();

  const [flower, setFlower] = useState<Flower | null>(null);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadOrderDetails() {
      try {
        const [farmSnapshot, flowerSnapshot] = await Promise.all([
          get(ref(database, `farms/${farmId}`)),
          get(ref(database, `flowers/${farmId}/${flowerId}`)),
        ]);

        if (!farmSnapshot.exists() || !flowerSnapshot.exists()) {
          Alert.alert("Error", "Farm or flower not found.");
          return;
        }

        setFarm(farmSnapshot.val());
        setFlower(flowerSnapshot.val());
      } catch (error) {
        Alert.alert("Error", "Unable to load order details.");
      } finally {
        setLoading(false);
      }
    }

    loadOrderDetails();
  }, [farmId, flowerId]);

  const numericQuantity = Number(quantity);

  const validQuantity =
    Number.isInteger(numericQuantity) &&
    numericQuantity > 0 &&
    numericQuantity <= (flower?.quantity ?? 0);

  const totalPrice =
    flower && validQuantity
      ? Number((flower.price * numericQuantity).toFixed(2))
      : 0;

  async function handlePlaceOrder() {
    if (
      !user ||
      profile?.role !== "customer" ||
      !flower ||
      !farm ||
      saving
    ) {
      return;
    }

    if (!validQuantity) {
      Alert.alert("Error", "Please enter a valid quantity.");
      return;
    }

    setSaving(true);

    try {
      const latestSnapshot = await get(
        ref(database, `flowers/${farmId}/${flowerId}`)
      );

      if (!latestSnapshot.exists()) {
        Alert.alert("Error", "This flower is no longer available.");
        return;
      }

      const latestFlower = latestSnapshot.val() as Flower;

      if (latestFlower.quantity < numericQuantity) {
        setFlower(latestFlower);

        Alert.alert("Error", "Not enough flowers available.");
        return;
      }

      if (latestFlower.price !== flower.price) {
        setFlower(latestFlower);

        Alert.alert(
          "Price Changed",
          "The price has changed. Please review your order."
        );
        return;
      }

      const orderRef = push(ref(database, "orders"));

      await set(orderRef, {
        customerId: user.uid,
        customerName: profile.name,
        farmerId: farmId,
        farmName: farm.name,
        flowerId: flowerId,
        flowerName: latestFlower.name,
        quantity: numericQuantity,
        unitPrice: latestFlower.price,
        totalPrice: totalPrice,
        status: "Pending",
        createdAt: Date.now(),
      });

      try {
        await sendOrderNotification(
          latestFlower.name,
          numericQuantity,
          farm.name
        );
      } catch (error) {
        console.warn("Unable to display notification:", error);
      }

      Alert.alert(
        "Order Placed",
        "Your order has been submitted to the farmer.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      Alert.alert(
        "Order Failed",
        error instanceof Error
          ? error.message
          : "Unable to place order."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!farm || !flower) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Order details could not be loaded.
        </Text>

        <Pressable
          style={formStyles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={formStyles.buttonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={formStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Flower Information */}

        <View style={styles.flowerCard}>
          {flower.imageUrl ? (
            <Image
              source={{ uri: flower.imageUrl }}
              style={styles.flowerImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>🌷</Text>
            </View>
          )}

          <View style={styles.flowerContent}>
            <Text style={styles.flowerName}>{flower.name}</Text>

            <Text style={styles.description}>
              {flower.description}
            </Text>

            <View style={styles.priceRow}>
              <View style={styles.unitPriceContainer}>
                <Text style={styles.price}>
                  ${flower.price.toFixed(2)}
                </Text>

                <Text style={styles.unitLabel}> each</Text>
              </View>

              <View
                style={[
                  styles.stockBadge,
                  flower.quantity > 0
                    ? styles.inStockBadge
                    : styles.outOfStockBadge,
                ]}
              >
                <Text
                  style={[
                    styles.stockText,
                    flower.quantity > 0
                      ? styles.inStockText
                      : styles.outOfStockText,
                  ]}
                >
                  {flower.quantity > 0
                    ? `${flower.quantity} available`
                    : "Out of Stock"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Pickup Information */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pickup Information</Text>

          <Text style={styles.farmName}>{farm.name}</Text>

          <View style={styles.addressRow}>
            <Text style={styles.addressIcon}>📍</Text>
            <Text style={styles.address}>{farm.address}</Text>
          </View>
        </View>

        {/* Order Details */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Details</Text>

          <Text style={formStyles.label}>Quantity</Text>

          <View style={styles.quantityRow}>
            <Pressable
              style={[
                styles.quantityButton,
                (saving || numericQuantity <= 1) &&
                  formStyles.disabledButton,
              ]}
              onPress={() =>
                setQuantity(
                  String(Math.max(1, numericQuantity - 1))
                )
              }
              disabled={
                saving ||
                !Number.isInteger(numericQuantity) ||
                numericQuantity <= 1
              }
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </Pressable>

            <TextInput
              style={styles.quantityInput}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              placeholder="1"
              placeholderTextColor={colors.textSecondary}
              editable={!saving}
              accessibilityLabel="Order quantity"
            />

            <Pressable
              style={[
                styles.quantityButton,
                (saving || numericQuantity >= flower.quantity) &&
                  formStyles.disabledButton,
              ]}
              onPress={() =>
                setQuantity(
                  String(
                    Math.min(
                      flower.quantity,
                      numericQuantity + 1
                    )
                  )
                )
              }
              disabled={
                saving ||
                !Number.isInteger(numericQuantity) ||
                numericQuantity < 0 ||
                numericQuantity >= flower.quantity
              }
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
          </View>

          {!validQuantity && (
            <Text style={styles.validationText}>
              {flower.quantity > 0
                ? `Enter a quantity between 1 and ${flower.quantity}.`
                : "This flower is currently out of stock."}
            </Text>
          )}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Order Total</Text>

            <Text style={styles.totalPrice}>
              ${totalPrice.toFixed(2)}
            </Text>
          </View>

          <Text style={styles.paymentText}>
            Payment will be arranged at pickup.
          </Text>
        </View>

        {/* Place Order */}

        <Pressable
          style={({ pressed }) => [
            formStyles.button,
            pressed && formStyles.pressed,
            (saving || !validQuantity) &&
              formStyles.disabledButton,
          ]}
          onPress={handlePlaceOrder}
          disabled={saving || !validQuantity}
          accessibilityRole="button"
        >
          {saving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator color={colors.surface} />

              <Text style={formStyles.buttonText}>
                Placing Order...
              </Text>
            </View>
          ) : (
            <Text style={formStyles.buttonText}>
              Place Order
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  flowerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: spacing.md,
    elevation: 1,
  },
  flowerImage: {
    width: "100%",
    height: 180,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    height: 120,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    fontSize: 42,
  },
  flowerContent: {
    padding: spacing.md,
  },
  flowerName: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  unitPriceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
  },
  unitLabel: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  stockBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  inStockBadge: {
    backgroundColor: "#E2EDE3",
  },
  outOfStockBadge: {
    backgroundColor: "#FBE2E2",
  },
  stockText: {
    fontSize: typography.caption,
    fontWeight: "600",
  },
  inStockText: {
    color: colors.primary,
  },
  outOfStockText: {
    color: colors.danger,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: typography.subheading,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.md,
  },
  farmName: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  addressIcon: {
    fontSize: typography.body,
  },
  address: {
    flex: 1,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  quantityButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityButtonText: {
    fontSize: 26,
    fontWeight: "600",
    color: colors.primary,
  },
  quantityInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: typography.subheading,
    textAlign: "center",
    backgroundColor: colors.background,
  },
  validationText: {
    fontSize: typography.caption,
    color: colors.danger,
    marginTop: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  totalLabel: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.text,
  },
  totalPrice: {
    fontSize: typography.title,
    fontWeight: "bold",
    color: colors.primary,
  },
  paymentText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  savingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  errorText: {
    fontSize: typography.body,
    color: colors.danger,
    textAlign: "center",
    marginBottom: spacing.md,
  },
});