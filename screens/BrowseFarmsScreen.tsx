import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { ref, onValue } from "firebase/database";
import { database } from "../services/firebase";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

import { colors, spacing, typography, radius } from "../theme/theme";

type Farm = {
  id: string;
  name: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
};

type Props = NativeStackScreenProps<RootStackParamList, "BrowseFarms">;

export default function BrowseFarmsScreen({ navigation }: Props) {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const farmsRef = ref(database, "farms");

    const unsubscribe = onValue(
      farmsRef,
      (snapshot) => {
        const data = snapshot.val();

        if (data) {
          const farmList = Object.entries(data).map(([id, value]) => ({
            ...(value as Omit<Farm, "id">),
            id,
          }));

          setFarms(farmList);
        } else {
          setFarms([]);
        }

        setError("");
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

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
          Unable to load farms: {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={farms}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.farmCount}>
            {farms.length} {farms.length === 1 ? "farm" : "farms"} available
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🌱</Text>

            <Text style={styles.emptyTitle}>
              No Farms Available
            </Text>

            <Text style={styles.emptyText}>
              Check back later for local flower farms.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.farmImage}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderIcon}>🌼</Text>
              </View>
            )}

            <View style={styles.cardContent}>
              <Text style={styles.farmName}>{item.name}</Text>

              <Text style={styles.description}>
                {item.description}
              </Text>

              <View style={styles.addressContainer}>
                <Text style={styles.addressIcon}>📍</Text>

                <Text style={styles.address}>
                  {item.address}
                </Text>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  navigation.navigate("FarmDetails", {
                    farmId: item.id,
                  })
                }
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>View Farm</Text>
              </Pressable>
            </View>
          </View>
        )}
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
  farmCount: {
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
    elevation: 2,
  },
  farmImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: colors.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderIcon: {
    fontSize: 48,
  },
  cardContent: {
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
    marginBottom: spacing.md,
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  addressIcon: {
    fontSize: 16,
  },
  address: {
    flex: 1,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  buttonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.75,
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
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