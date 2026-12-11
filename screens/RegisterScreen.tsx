import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { createUserWithEmailAndPassword, signOut } from "firebase/auth";

import { ref, set } from "firebase/database";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { auth, database } from "../services/firebase";
import type { RootStackParamList } from "../navigation/types";
import { formStyles } from "../theme/formStyles";
import { colors, spacing, typography, radius } from "../theme/theme";

type UserRole = "customer" | "farmer";
type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("customer");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (loading) {
      return;
    }

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Error", "Please complete all fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;

      try {
        await set(ref(database, `users/${user.uid}`), {
          name: name.trim(),
          email: user.email,
          role: role,
        });
      } catch (error) {
        await signOut(auth);

        Alert.alert(
          "Profile Error",
          "Your account was created, but your profile could not be saved.",
        );

        console.error(error);
        return;
      }

      await signOut(auth);

      Alert.alert("Success", "Account created successfully!");
    } catch (error) {
      Alert.alert(
        "Registration Failed",
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={formStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[formStyles.content, { padding: spacing.md }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          {/* <Text style={styles.brandName}>FlowerFarm</Text> */}
          <Text style={styles.heading}>Join FlowerFarm</Text>
        </View>

        <View style={formStyles.card}>
          <Text style={formStyles.label}>Full Name</Text>

          <TextInput
            style={formStyles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="words"
            editable={!loading}
          />

          <Text style={formStyles.label}>Email Address</Text>

          <TextInput
            style={formStyles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor={colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={formStyles.label}>Password</Text>

          <TextInput
            style={formStyles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            editable={!loading}
          />

          <Text style={formStyles.label}>Confirm Password</Text>

          <TextInput
            style={formStyles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm your password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            editable={!loading}
          />

          <Text style={formStyles.label}>Account Type</Text>

          <View style={styles.roleContainer}>
            <Pressable
              style={[
                styles.roleCard,
                role === "customer" && styles.selectedRole,
              ]}
              onPress={() => setRole("customer")}
              disabled={loading}
              accessibilityRole="button"
              accessibilityState={{ selected: role === "customer" }}
            >
              <Text style={styles.roleIcon}>🛍️</Text>

              <Text style={styles.roleTitle}>Customer</Text>

              <Text style={styles.roleDescription}>
                Discover and order local flowers
              </Text>

              {role === "customer" && (
                <Text style={styles.selectedText}>✓ Selected</Text>
              )}
            </Pressable>

            <Pressable
              style={[
                styles.roleCard,
                role === "farmer" && styles.selectedRole,
              ]}
              onPress={() => setRole("farmer")}
              disabled={loading}
              accessibilityRole="button"
              accessibilityState={{ selected: role === "farmer" }}
            >
              <Text style={styles.roleIcon}>🌱</Text>

              <Text style={styles.roleTitle}>Farmer</Text>

              <Text style={styles.roleDescription}>
                Manage and sell your flowers
              </Text>

              {role === "farmer" && (
                <Text style={styles.selectedText}>✓ Selected</Text>
              )}
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              formStyles.button,
              pressed && formStyles.pressed,
              loading && formStyles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <Text style={formStyles.buttonText}>Create Account</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>

          <Pressable
            onPress={() => navigation.navigate("Login")}
            disabled={loading}
          >
            <Text style={formStyles.link}>Log In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  brandName: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.primary,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  heading: {
    fontSize: typography.heading,
    fontWeight: "bold",
    color: colors.primary,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
  roleContainer: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  roleCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: "center",
    minHeight: 110,
  },
  selectedRole: {
    backgroundColor: colors.secondary,
    borderColor: colors.primary,
  },
  roleIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  roleTitle: {
    fontSize: typography.body,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  roleDescription: {
    fontSize: typography.caption,
    color: colors.text,
    textAlign: "center",
    lineHeight: 18,
  },
  selectedText: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.primary,
    marginTop: spacing.sm,
  },
  footer: {
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  footerText: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
});
