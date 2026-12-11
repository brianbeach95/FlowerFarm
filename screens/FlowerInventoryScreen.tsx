import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { ref, onValue, remove } from "firebase/database";
import { ref as storageRef, deleteObject } from "firebase/storage";
import { database, storage } from "../services/firebase";
import { useAuth } from "../context/AuthContext";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

import { colors, spacing, typography, radius } from "../theme/theme";

type Flower = {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl: string;
  createdAt: number;
};

type Props = NativeStackScreenProps<RootStackParamList, "FlowerInventory">;

export default function FlowerInventoryScreen({ navigation }: Props) {
  const { user } = useAuth();

  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setFlowers([]);
      setLoading(false);
      return;
    }

    const flowersRef = ref(database, `flowers/${user.uid}`);

    const unsubscribe = onValue(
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

  function handleDeleteFlower(flower: Flower) {
    if (!user) {
      return;
    }

    const flowerRef = ref(
      database,
      `flowers/${user.uid}/${flower.id}`
    );

    Alert.alert(
      "Delete Flower",
      `Are you sure you want to delete ${flower.name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await remove(flowerRef);

              if (flower.imageUrl) {
                try {
                  const imageRef = storageRef(
                    storage,
                    `flowers/${user.uid}/${flower.id}`
                  );

                  await deleteObject(imageRef);
                } catch (error) {
                  console.warn(
                    "Unable to delete flower image:",
                    error
                  );
                }
              }

              Alert.alert(
                "Success",
                "Flower deleted successfully."
              );
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error
                  ? error.message
                  : "Unable to delete flower."
              );
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Unable to load inventory: {error}
        </Text>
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
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.pressed,
              ]}
              onPress={() => navigation.navigate("FlowerForm")}
              accessibilityRole="button"
            >
              <Text style={styles.addButtonText}>
                + Add Flower
              </Text>
            </Pressable>

            <Text style={styles.flowerCount}>
              {flowers.length}{" "}
              {flowers.length === 1
                ? "flower listing"
                : "flower listings"}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.placeholderIcon}>🌷</Text>

            <Text style={styles.emptyTitle}>
              No Flowers Added
            </Text>

            <Text style={styles.emptyText}>
              Add your first flower to your inventory.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const inStock = item.quantity > 0;

          return (
            <View style={styles.card}>
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.flowerImage}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderIcon}>🌼</Text>
                </View>
              )}

              <View style={styles.cardContent}>
                <Text style={styles.flowerName}>
                  {item.name}
                </Text>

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

                <View style={styles.buttonRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.editButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() =>
                      navigation.navigate("FlowerForm", {
                        flowerId: item.id,
                      })
                    }
                    accessibilityRole="button"
                  >
                    <Text style={styles.editButtonText}>
                      Edit
                    </Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleDeleteFlower(item)}
                    accessibilityRole="button"
                  >
                    <Text style={styles.deleteButtonText}>
                      Delete
                    </Text>
                  </Pressable>
                </View>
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
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  addButtonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: "600",
  },
  flowerCount: {
    fontSize: typography.small,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  card: {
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
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderIcon: {
    fontSize: 42,
  },
  cardContent: {
    padding: spacing.md,
  },
  flowerName: {
    fontSize: typography.subheading,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  buttonRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  editButton: {
    flex: 1,
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    padding: spacing.md,
    alignItems: "center",
  },
  editButtonText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.text,
  },
  deleteButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  deleteButtonText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.danger,
  },
  pressed: {
    opacity: 0.75,
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.primary,
    marginTop: spacing.md,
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