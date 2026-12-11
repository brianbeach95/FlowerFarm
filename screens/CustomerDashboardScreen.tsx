import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useAuth } from "../context/AuthContext";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

import {
  colors,
  spacing,
  typography,
  radius,
} from "../theme/theme";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "CustomerDashboard"
>;

export default function CustomerDashboardScreen({ navigation }: Props) {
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

        {/* <Text style={styles.subtitle}>
          Test subtitle
        </Text> */}
      </View>

      <Text style={styles.sectionTitle}>Explore FlowerFarm</Text>

      <Pressable
        style={({ pressed }) => [
          styles.heroCard,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("BrowseFarms")}
        accessibilityRole="button"
      >
        <Image
          source={require("../assets/welcome-flowers.png")}
          style={styles.heroImage}
        />

        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Browse Farms</Text>

          <Text style={styles.cardDescription}>
            Discover local growers and seasonal flowers.
          </Text>

          <View style={styles.heroLink}>
            <Text style={styles.linkText}>Explore farms</Text>
            <Text style={styles.arrow}>→</Text>
          </View>
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.featureCard,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("Map")}
        accessibilityRole="button"
      >
        <View style={[styles.iconContainer, styles.mapIcon]}>
          <Text style={styles.icon}>📍</Text>
        </View>

        <View style={styles.featureContent}>
          <Text style={styles.cardTitle}>Explore Map</Text>

          <Text style={styles.cardDescription}>
            Find nearby flower farms.
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.featureCard,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate("MyOrders")}
        accessibilityRole="button"
      >
        <View style={[styles.iconContainer, styles.orderIcon]}>
          <Text style={styles.icon}>🛍️</Text>
        </View>

        <View style={styles.featureContent}>
          <Text style={styles.cardTitle}>My Orders</Text>

          <Text style={styles.cardDescription}>
            View and track your flower orders.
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
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: spacing.md,
    elevation: 2,
  },
  heroImage: {
    width: "100%",
    height: 180,
    resizeMode: "cover",
  },
  heroContent: {
    padding: spacing.md,
  },
  heroTitle: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  heroLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  linkText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: "600",
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
    elevation: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  mapIcon: {
    backgroundColor: colors.secondary,
  },
  orderIcon: {
    backgroundColor: colors.accent,
  },
  icon: {
    fontSize: 24,
  },
  featureContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: typography.subheading,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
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
  footer: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});