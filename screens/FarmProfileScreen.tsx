import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Pressable,
  ScrollView,
  Alert,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import MapView, { Marker, type LatLng } from "react-native-maps";
import { ref, get, update } from "firebase/database";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";

import { database } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import { uploadImage } from "../services/imageService";
import { formStyles } from "../theme/formStyles";
import { colors, spacing, typography, radius } from "../theme/theme";

export default function FarmProfileScreen() {
  const { user, profile } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchingAddress, setSearchingAddress] = useState(false);

  const mapRef = useRef<MapView>(null);

  const [selectedLocation, setSelectedLocation] =
    useState<LatLng | null>(null);

  const [showMap, setShowMap] = useState(false);

  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    async function loadFarmProfile() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const snapshot = await get(
          ref(database, `farms/${user.uid}`)
        );

        if (snapshot.exists()) {
          const farm = snapshot.val();

          setName(farm.name ?? "");
          setDescription(farm.description ?? "");
          setEmail(farm.email ?? "");
          setPhone(farm.phone ?? "");
          setAddress(farm.address ?? "");

          if (
            typeof farm.latitude === "number" &&
            typeof farm.longitude === "number"
          ) {
            setSelectedLocation({
              latitude: farm.latitude,
              longitude: farm.longitude,
            });
          }

          setImageUrl(farm.imageUrl ?? "");
        }
      } catch (error) {
        Alert.alert("Error", "Unable to load farm profile.");
      } finally {
        setLoading(false);
      }
    }

    loadFarmProfile();
  }, [user?.uid]);

  async function handleSaveProfile() {
    if (saving || searchingAddress) {
      return;
    }

    if (!user || profile?.role !== "farmer") {
      Alert.alert("Error", "You must be logged in as a farmer.");
      return;
    }

    if (
      !name.trim() ||
      !description.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      Alert.alert("Error", "Please complete all farm information.");
      return;
    }

    if (!selectedLocation) {
      Alert.alert(
        "Location Required",
        "Please select your farm's pickup location on the map."
      );
      return;
    }

    setSaving(true);

    try {
      let uploadedImageUrl = imageUrl;

      if (selectedImage) {
        uploadedImageUrl = await uploadImage(
          selectedImage,
          `farms/${user.uid}/profile`
        );
      }

      await update(ref(database, `farms/${user.uid}`), {
        ownerId: user.uid,
        name: name.trim(),
        description: description.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        imageUrl: uploadedImageUrl,
      });

      setImageUrl(uploadedImageUrl);
      setSelectedImage(null);

      Alert.alert("Success", "Farm profile saved successfully!");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Unable to save farm profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleFindAddress() {
    if (!address.trim()) {
      Alert.alert("Error", "Please enter a pickup address.");
      return;
    }

    setSearchingAddress(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please allow location access."
        );
        return;
      }

      const results = await Location.geocodeAsync(address.trim());

      if (results.length === 0) {
        Alert.alert(
          "Address Not Found",
          "Please check your pickup address."
        );
        return;
      }

      const coordinates = {
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      };

      setSelectedLocation(coordinates);
      setShowMap(true);

      mapRef.current?.animateToRegion({
        ...coordinates,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      Alert.alert("Error", "Unable to locate the address.");
    } finally {
      setSearchingAddress(false);
    }
  }

  async function handleMapPress(coordinates: LatLng) {
    if (saving || searchingAddress) {
      return;
    }

    setSelectedLocation(coordinates);
    setSearchingAddress(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        return;
      }

      const results =
        await Location.reverseGeocodeAsync(coordinates);

      if (results.length > 0) {
        const location = results[0];

        const streetAddress = [
          location.streetNumber,
          location.street,
        ]
          .filter(Boolean)
          .join(" ");

        const formattedAddress = [
          streetAddress,
          location.city,
          location.region,
          location.postalCode,
        ]
          .filter(Boolean)
          .join(", ");

        if (formattedAddress) {
          setAddress(formattedAddress);
        }
      }
    } catch (error) {
      Alert.alert(
        "Address Lookup Failed",
        "Your marker is still selected. Please enter the pickup address manually."
      );
    } finally {
      setSearchingAddress(false);
    }
  }

  async function handleSelectImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled) {
        const image = result.assets[0];

        if (
          image.fileSize &&
          image.fileSize > 5 * 1024 * 1024
        ) {
          Alert.alert(
            "Error",
            "Please select an image smaller than 5 MB."
          );
          return;
        }

        setSelectedImage(image);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select an image.");
    }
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

  return (
    <ScrollView
      style={formStyles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Farm Information */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Farm Information
        </Text>

        <Text style={formStyles.label}>Farm Name</Text>

        <TextInput
          style={formStyles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter farm name"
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
          placeholder="Tell customers about your farm"
          placeholderTextColor={colors.textSecondary}
          multiline
          editable={!saving}
        />

        <Text style={formStyles.label}>Business Email</Text>

        <TextInput
          style={formStyles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Enter business email"
          placeholderTextColor={colors.textSecondary}
          editable={!saving}
        />

        <Text style={formStyles.label}>Business Phone</Text>

        <TextInput
          style={styles.lastInput}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="Enter phone number"
          placeholderTextColor={colors.textSecondary}
          editable={!saving}
        />
      </View>

      {/* Pickup Location */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Pickup Location
        </Text>

        <Text style={formStyles.label}>Pickup Address</Text>

        <TextInput
          style={[
            formStyles.input,
            styles.addressInput,
          ]}
          value={address}
          onChangeText={setAddress}
          placeholder="Enter pickup address"
          placeholderTextColor={colors.textSecondary}
          multiline
          editable={!saving && !searchingAddress}
        />

        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && formStyles.pressed,
            (saving || searchingAddress) &&
              formStyles.disabledButton,
          ]}
          onPress={handleFindAddress}
          disabled={saving || searchingAddress}
        >
          <Text style={styles.secondaryButtonText}>
            {searchingAddress
              ? "Searching..."
              : "Find Address on Map"}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.outlineButton,
            pressed && formStyles.pressed,
            saving && formStyles.disabledButton,
          ]}
          onPress={() => setShowMap(!showMap)}
          disabled={saving}
        >
          <Text style={styles.outlineButtonText}>
            {showMap
              ? "Hide Map"
              : selectedLocation
                ? "View / Adjust Location"
                : "Select Farm Location"}
          </Text>
        </Pressable>

        {showMap && (
          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{
                latitude:
                  selectedLocation?.latitude ?? 36.154,
                longitude:
                  selectedLocation?.longitude ?? -95.993,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
              onPress={(event) => {
                if (!searchingAddress && !saving) {
                  handleMapPress(
                    event.nativeEvent.coordinate
                  );
                }
              }}
            >
              {selectedLocation && (
                <Marker
                  coordinate={selectedLocation}
                  title="Farm Pickup Location"
                />
              )}
            </MapView>
          </View>
        )}

        {selectedLocation && (
          <View style={styles.locationStatus}>
            <Text style={styles.locationStatusText}>
              ✓ Pickup location selected
            </Text>
          </View>
        )}

        {showMap && (
          <Text style={styles.helperText}>
            Tap the map to adjust your pickup location.
          </Text>
        )}
      </View>

      {/* Farm Picture */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Farm Picture
        </Text>

        {selectedImage?.uri || imageUrl ? (
          <Image
            source={{
              uri: selectedImage?.uri || imageUrl,
            }}
            style={styles.farmImage}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderIcon}>🌱</Text>

            <Text style={styles.helperText}>
              No farm picture selected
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
        >
          <Text style={styles.outlineButtonText}>
            {selectedImage || imageUrl
              ? "Change Farm Picture"
              : "Select Farm Picture"}
          </Text>
        </Pressable>
      </View>

      {/* Save Profile */}

      <View style={styles.saveButtonContainer}>
        <Button
          title={saving ? "Saving..." : "Save Profile"}
          color={colors.primary}
          onPress={handleSaveProfile}
          disabled={saving || searchingAddress}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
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
  lastInput: {
    ...formStyles.input,
    marginBottom: 0,
  },
  addressInput: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  secondaryButton: {
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  secondaryButtonText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.text,
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  outlineButtonText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.primary,
  },
  mapContainer: {
    borderRadius: radius.md,
    overflow: "hidden",
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: {
    width: "100%",
    height: 280,
  },
  locationStatus: {
    backgroundColor: "#E2EDE3",
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  locationStatusText: {
    fontSize: typography.small,
    fontWeight: "600",
    color: colors.primary,
  },
  helperText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: "center",
    lineHeight: 18,
  },
  farmImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  imagePlaceholder: {
    height: 140,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  placeholderIcon: {
    fontSize: 40,
  },
  saveButtonContainer: {
    borderRadius: radius.md,
    overflow: "hidden",
    marginTop: spacing.sm,
  },
});