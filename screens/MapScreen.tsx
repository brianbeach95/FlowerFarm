import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import { ref, onValue } from "firebase/database";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { database } from "../services/firebase";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Map">;

type Farm = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export default function MapScreen({ navigation }: Props) {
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
          const farmList = Object.entries(data)
            .map(([id, value]) => ({
              ...(value as Omit<Farm, "id">),
              id,
            }))
            .filter(
              (farm) =>
                Number.isFinite(farm.latitude) &&
                Number.isFinite(farm.longitude)
            );

          setFarms(farmList);
        } else {
          setFarms([]);
        }

        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (error) {
    return <Text>Unable to load farm locations: {error}</Text>;
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: farms[0]?.latitude ?? 36.154,
          longitude: farms[0]?.longitude ?? -95.993,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        }}
      >
        {farms.map((farm) => (
          <Marker
            key={farm.id}
            coordinate={{
              latitude: farm.latitude,
              longitude: farm.longitude,
            }}
          >
            <Callout
              onPress={() =>
                navigation.navigate("FarmDetails", {
                  farmId: farm.id,
                })
              }
            >
              <View>
                <Text style={styles.farmName}>{farm.name}</Text>
                <Text>{farm.address}</Text>
                <Text style={styles.link}>Tap to view farm</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  farmName: {
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    color: "green",
    marginTop: 5,
  },
});