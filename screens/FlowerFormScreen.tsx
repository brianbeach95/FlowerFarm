import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { ref, push, set, get, update } from "firebase/database";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";

import { database } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../navigation/types";
import { uploadImage } from "../services/imageService";

import { formStyles } from "../theme/formStyles";
import { colors, spacing, typography, radius } from "../theme/theme";

type Props = NativeStackScreenProps<RootStackParamList, "FlowerForm">;

export default function FlowerFormScreen({ navigation, route }: Props) {
  const { user } = useAuth();

  const flowerId = route.params?.flowerId;
  const isEditing = !!flowerId;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [loadFailed, setLoadFailed] = useState(false);

  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (!flowerId) {
      setLoading(false);
      return;
    }

    if (!user) {
      setLoadFailed(true);
      setLoading(false);
      return;
    }

    async function loadFlower() {
      setLoading(true);
      setLoadFailed(false);

      try {
        const snapshot = await get(
          ref(database, `flowers/${user!.uid}/${flowerId}`)
        );

        if (!snapshot.exists()) {
          setLoadFailed(true);
          Alert.alert("Error", "Flower not found.");
          return;
        }

        const flower = snapshot.val();

        setName(flower.name);
        setDescription(flower.description);
        setPrice(String(flower.price));
        setQuantity(String(flower.quantity));
        setImageUrl(flower.imageUrl ?? "");
      } catch (error) {
        setLoadFailed(true);
        Alert.alert("Error", "Unable to load flower.");
      } finally {
        setLoading(false);
      }
    }

    loadFlower();
  }, [user, flowerId]);

  async function handleSelectImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select image.");
    }
  }

  async function handleSaveFlower() {
    if (!user || saving) {
      return;
    }

    if (
      !name.trim() ||
      !description.trim() ||
      !price.trim() ||
      !quantity.trim()
    ) {
      Alert.alert("Error", "Please complete all fields.");
      return;
    }

    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      Alert.alert("Error", "Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(numericQuantity) || numericQuantity < 0) {
      Alert.alert("Error", "Please enter a valid quantity.");
      return;
    }

    setSaving(true);

    try {
      const flowerRef = isEditing
        ? ref(database, `flowers/${user.uid}/${flowerId}`)
        : push(ref(database, `flowers/${user.uid}`));

      let uploadedImageUrl = imageUrl;

      if (selectedImage) {
        uploadedImageUrl = await uploadImage(
          selectedImage,
          `flowers/${user.uid}/${flowerRef.key}`
        );
      }

      const flowerData = {
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        quantity: numericQuantity,
        imageUrl: uploadedImageUrl,
      };

      if (isEditing) {
        await update(flowerRef, flowerData);
      } else {
        await set(flowerRef, {
          ...flowerData,
          createdAt: Date.now(),
        });
      }

      Alert.alert(
        "Success",
        isEditing
          ? "Flower updated successfully."
          : "Flower added successfully.",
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
        "Error",
        error instanceof Error
          ? error.message
          : "Unable to save flower."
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

  if (loadFailed) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Unable to load flower.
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
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Flower Information
          </Text>

          <Text style={formStyles.label}>Flower Name</Text>

          <TextInput
            style={formStyles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter flower name"
            placeholderTextColor={colors.textSecondary}
            editable={!saving}
          />

          <Text style={formStyles.label}>Description</Text>

          <TextInput
            style={[
              formStyles.input,
              formStyles.multilineInput,
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="Enter flower description"
            placeholderTextColor={colors.textSecondary}
            multiline
            editable={!saving}
          />

          <View style={styles.fieldRow}>
            <View style={styles.fieldColumn}>
              <Text style={formStyles.label}>Price ($)</Text>

              <TextInput
                style={styles.lastInput}
                value={price}
                onChangeText={setPrice}
                placeholder="0.00"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                editable={!saving}
              />
            </View>

            <View style={styles.fieldColumn}>
              <Text style={formStyles.label}>
                Available Quantity
              </Text>

              <TextInput
                style={styles.lastInput}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
                editable={!saving}
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Flower Picture
          </Text>

          {selectedImage?.uri || imageUrl ? (
            <Image
              source={{
                uri: selectedImage?.uri || imageUrl,
              }}
              style={styles.flowerImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>🌷</Text>

              <Text style={styles.placeholderText}>
                No picture selected
              </Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.outlineButton,
              pressed && formStyles.pressed,
              saving && formStyles.disabledButton,
            ]}
            onPress={handleSelectImage}
            disabled={saving}
            accessibilityRole="button"
          >
            <Text style={styles.outlineButtonText}>
              {selectedImage || imageUrl
                ? "Change Flower Picture"
                : "Select Flower Picture"}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            formStyles.button,
            pressed && formStyles.pressed,
            saving && formStyles.disabledButton,
          ]}
          onPress={handleSaveFlower}
          disabled={saving}
          accessibilityRole="button"
        >
          {saving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator color={colors.surface} />

              <Text style={formStyles.buttonText}>
                Saving...
              </Text>
            </View>
          ) : (
            <Text style={formStyles.buttonText}>
              {isEditing ? "Update Flower" : "Save Flower"}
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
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
  fieldRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  fieldColumn: {
    flex: 1,
  },
  lastInput: {
    ...formStyles.input,
    marginBottom: 0,
  },
  flowerImage: {
    width: "100%",
    height: 180,
    resizeMode: "cover",
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  imagePlaceholder: {
    height: 120,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  placeholderIcon: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  outlineButtonText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: "600",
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