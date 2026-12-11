import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useAuth } from "../context/AuthContext";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { colors, spacing, typography, radius } from "../theme/theme";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "FarmerDashboard"
>;

export default function FarmerDashboardScreen({ navigation }: Props) {
  const { profile, logout } = useAuth();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.welcome}>
          Welcome, {profile?.name}!
        </Text>
        <Text style={styles.subtitle}>Farmer Dashboard</Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("FarmProfile")}
        accessibilityRole="button"
      >
        <View style={[styles.iconContainer, styles.farmIcon]}>
          <Text style={styles.icon}>🌱</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Farm Profile</Text>
          <Text style={styles.cardDescription}>
            Manage your farm information, picture, and pickup location.
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("FlowerInventory")}
        accessibilityRole="button"
      >
        <View style={[styles.iconContainer, styles.flowerIcon]}>
          <Text style={styles.icon}>🌷</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Flower Inventory</Text>
          <Text style={styles.cardDescription}>
            Add, edit, and remove flower listings.
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("ManageOrders")}
        accessibilityRole="button"
      >
        <View style={[styles.iconContainer, styles.orderIcon]}>
          <Text style={styles.icon}>📋</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Manage Orders</Text>
          <Text style={styles.cardDescription}>
            View customer orders and update their status.
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.pressed,
        ]}
        onPress={logout}
        accessibilityRole="button"
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  welcome: {
    fontSize: typography.title,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
    minHeight: 100,
    elevation: 1,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  farmIcon: {
    backgroundColor: colors.secondary,
  },
  flowerIcon: {
    backgroundColor: colors.accent,
  },
  orderIcon: {
    backgroundColor: colors.secondary,
  },
  icon: {
    fontSize: 26,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  arrow: {
    fontSize: 24,
    color: colors.primary,
  },
  logoutButton: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  logoutText: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});