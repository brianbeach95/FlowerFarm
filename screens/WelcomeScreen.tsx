import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../navigation/types";

import {
  colors,
  spacing,
  typography,
  radius,
} from "../theme/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.branding}>
          <Text style={styles.brandName}>FlowerFarm</Text>

          <Text style={styles.tagline}>
            For flower farmers and flower lovers
          </Text>
        </View>

        <Image
          source={require("../assets/welcome-flowers.png")}
          style={styles.heroImage}
        />

        <View style={styles.introduction}>
          <Text style={styles.heading}>
            Fresh Flowers. Local Farmers.
          </Text>

          <Text style={styles.description}>
            Discover local flower farms and order freshly
            grown flowers directly from the people who grow them.
          </Text>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.primaryButtonText}>Log In</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
            onPress={() => navigation.navigate("Register")}
          >
            <Text style={styles.secondaryButtonText}>
              Create Account
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.outlineButton,
              pressed && styles.pressed,
            ]}
            onPress={() => navigation.navigate("BrowseFarms")}
          >
            <Text style={styles.outlineButtonText}>
              Browse Farms as Guest
            </Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          By Brian Beach
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  branding: {
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  brandName: {
    fontSize: 38,
    fontWeight: "bold",
    color: colors.primary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: typography.small,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  heroImage: {
    width: "100%",
    height: 240,
    borderRadius: radius.xl,
    resizeMode: "cover",
  },
  introduction: {
    alignItems: "center",
    marginVertical: spacing.lg,
  },
  heading: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
  buttons: {
    gap: spacing.md,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: colors.secondary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
  },
  outlineButtonText: {
    color: colors.primary,
    fontSize: typography.body,
    fontWeight: "600",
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