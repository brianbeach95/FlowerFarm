import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { ref, onValue } from "firebase/database";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { database } from "../services/firebase";
import type { RootStackParamList } from "../navigation/types";
import { useAuth } from "../context/AuthContext";
import { colors, spacing, typography, radius } from "../theme/theme";

type Props = NativeStackScreenProps<RootStackParamList, "FarmDetails">;

type Farm = {
  name: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
};

type Flower = {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl: string;
};

export default function FarmDetailsScreen({ route, navigation }: Props) {
  const { user, profile } = useAuth();
  const { farmId } = route.params;

  const [farm, setFarm] = useState<Farm | null>(null);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [loading, setLoading] = useState(true);
  const [flowersLoading, setFlowersLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const farmRef = ref(database, `farms/${farmId}`);
    const flowersRef = ref(database, `flowers/${farmId}`);

    const unsubscribeFarm = onValue(
      farmRef,
      (snapshot) => {
        setFarm(snapshot.val());
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    const unsubscribeFlowers = onValue(
      flowersRef,
      (snapshot) => {
        const data = snapshot.val();

        if (data) {
          const flowerList = Object.entries(data).map(([id, value]) => ({
            ...(value as Omit<Flower, "id">),
            id,
          }));

          setFlowers(flowerList);
        } else {
          setFlowers([]);
        }

        setFlowersLoading(false);
      },
      (error) => {
        setError(error.message);
        setFlowersLoading(false);
      }
    );

    return () => {
      unsubscribeFarm();
      unsubscribeFlowers();
    };
  }, [farmId]);

  function handleOrderFlower(flower: Flower) {
    if (!user) {
      Alert.alert(
        "Login Required",
        "Please log in to place an order.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Login",
            onPress: () => navigation.navigate("Login"),
          },
        ]
      );

      return;
    }

    if (profile?.role === "customer") {
      navigation.navigate("OrderFlower", {
        farmId: farmId,
        flowerId: flower.id,
      });
    }
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Unable to load farm: {error}
        </Text>
      </View>
    );
  }

  if (loading || flowersLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!farm) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Farm not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={flowers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.farmCard}>
              {farm.imageUrl ? (
                <Image
                  source={{ uri: farm.imageUrl }}
                  style={styles.farmImage}
                />
              ) : (
                <View style={styles.farmPlaceholder}>
                  <Text style={styles.placeholderIcon}>🌱</Text>
                </View>
              )}

              <View style={styles.farmContent}>
                <Text style={styles.farmName}>{farm.name}</Text>

                <Text style={styles.description}>
                  {farm.description}
                </Text>
              </View>
            </View>

            <View style={styles.contactCard}>
              <Text style={styles.sectionTitle}>Farm Information</Text>

              <View style={styles.contactRow}>
                <Text style={styles.contactIcon}>📍</Text>

                <View style={styles.contactContent}>
                  <Text style={styles.contactLabel}>Pickup Address</Text>
                  <Text style={styles.contactValue}>{farm.address}</Text>
                </View>
              </View>

              <View style={styles.contactRow}>
                <Text style={styles.contactIcon}>✉️</Text>

                <View style={styles.contactContent}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>{farm.email}</Text>
                </View>
              </View>

              <View style={styles.contactRow}>
                <Text style={styles.contactIcon}>📞</Text>

                <View style={styles.contactContent}>
                  <Text style={styles.contactLabel}>Phone</Text>
                  <Text style={styles.contactValue}>{farm.phone}</Text>
                </View>
              </View>
            </View>

            <View style={styles.catalogHeader}>
              <Text style={styles.catalogTitle}>
                Available Flowers
              </Text>

              <Text style={styles.flowerCount}>
                {flowers.length} {flowers.length === 1 ? "listing" : "listings"}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.placeholderIcon}>🌷</Text>

            <Text style={styles.emptyText}>
              No flowers are currently listed.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const inStock = item.quantity > 0;

          return (
            <View style={styles.flowerCard}>
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.flowerImage}
                />
              ) : (
                <View style={styles.flowerPlaceholder}>
                  <Text style={styles.placeholderIcon}>🌼</Text>
                </View>
              )}

              <View style={styles.flowerContent}>
                <Text style={styles.flowerName}>{item.name}</Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.price}>
                    ${item.price.toFixed(2)}
                  </Text>

                  <View
                    style={[
                      styles.stockBadge,
                      inStock
                        ? styles.inStockBadge
                        : styles.outOfStockBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stockText,
                        inStock
                          ? styles.inStockText
                          : styles.outOfStockText,
                      ]}
                    >
                      {inStock
                        ? `${item.quantity} available`
                        : "Out of Stock"}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.orderButton,
                    !inStock && styles.disabledButton,
                    pressed && styles.pressed,
                  ]}
                  disabled={!inStock}
                  onPress={() => handleOrderFlower(item)}
                  accessibilityRole="button"
                >
                  <Text style={styles.orderButtonText}>
                    {!inStock
                      ? "Out of Stock"
                      : user
                        ? "Order Flower"
                        : "Login to Order"}
                  </Text>
                </Pressable>
              </View>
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
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  farmCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: spacing.md,
    elevation: 2,
  },
  farmImage: {
    width: "100%",
    height: 220,
    resizeMode: "cover",
  },
  farmPlaceholder: {
    height: 160,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    fontSize: 48,
  },
  farmContent: {
    padding: spacing.md,
  },
  farmName: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  contactCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  contactIcon: {
    fontSize: 20,
    width: 26,
  },
  contactContent: {
    flex: 1,
  },
  contactLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  contactValue: {
    fontSize: typography.small,
    color: colors.text,
    lineHeight: 20,
  },
  catalogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  catalogTitle: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
  },
  flowerCount: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  flowerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: "hidden",
    elevation: 1,
  },
  flowerImage: {
    width: "100%",
    height: 180,
    resizeMode: "cover",
  },
  flowerPlaceholder: {
    height: 120,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  flowerContent: {
    padding: spacing.md,
  },
  flowerName: {
    fontSize: typography.subheading,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  price: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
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
  orderButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
  },
  orderButtonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: "600",
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.75,
  },
  emptyContainer: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
  errorText: {
    fontSize: typography.body,
    color: colors.danger,
    textAlign: "center",
  },
});