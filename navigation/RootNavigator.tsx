import { View, Text, Button, ActivityIndicator } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "./types";

import { colors } from "../theme/theme";

import WelcomeScreen from "../screens/WelcomeScreen";
import RegisterScreen from "../screens/RegisterScreen";
import LoginScreen from "../screens/LoginScreen";
import MapScreen from "../screens/MapScreen";

import { useAuth } from "../context/AuthContext";

import CustomerDashboardScreen from "../screens/CustomerDashboardScreen";
import FarmerDashboardScreen from "../screens/FarmerDashboardScreen";

import FarmProfileScreen from "../screens/FarmProfileScreen";
import FlowerInventoryScreen from "../screens/FlowerInventoryScreen";
import FlowerFormScreen from "../screens/FlowerFormScreen";

import BrowseFarmsScreen from "../screens/BrowseFarmsScreen";
import FarmDetailsScreen from "../screens/FarmDetailsScreen";

import OrderFlowerScreen from "../screens/OrderFlowerScreen";
import MyOrdersScreen from "../screens/MyOrdersScreen";

import ManageOrdersScreen from "../screens/ManageOrdersScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, profile, loading, logout } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (
    user &&
    (!profile || (profile.role !== "farmer" && profile.role !== "customer"))
  ) {
    return (
      <View>
        <Text>Unable to load account profile.</Text>
        <Button title="Logout" onPress={() => logout()} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.surface,
        headerTitleStyle: {
          fontWeight: "600",
          fontSize: 20,
        },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      {!user ? (
        <>
          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Map" component={MapScreen} />

          <Stack.Screen
            name="BrowseFarms"
            component={BrowseFarmsScreen}
            options={{ title: "Browse Farms" }}
          />

          <Stack.Screen
            name="FarmDetails"
            component={FarmDetailsScreen}
            options={{ title: "Farm Details" }}
          />
        </>
      ) : profile?.role === "farmer" ? (
        <>
          <Stack.Screen
            name="FarmerDashboard"
            component={FarmerDashboardScreen}
            options={{ title: "FlowerFarm" }}
          />
          <Stack.Screen name="FarmProfile" component={FarmProfileScreen} />
          <Stack.Screen
            name="FlowerInventory"
            component={FlowerInventoryScreen}
            options={{ title: "Flower Inventory" }}
          />
          <Stack.Screen
            name="FlowerForm"
            component={FlowerFormScreen}
            options={({ route }) => ({
              title: route.params?.flowerId ? "Edit Flower" : "Add Flower",
            })}
          />
          <Stack.Screen
            name="ManageOrders"
            component={ManageOrdersScreen}
            options={{ title: "Manage Orders" }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="CustomerDashboard"
            component={CustomerDashboardScreen}
            options={{ title: "FlowerFarm" }}
          />

          <Stack.Screen
            name="BrowseFarms"
            component={BrowseFarmsScreen}
            options={{ title: "Browse Farms" }}
          />

          <Stack.Screen
            name="FarmDetails"
            component={FarmDetailsScreen}
            options={{ title: "Farm Details" }}
          />

          <Stack.Screen
            name="OrderFlower"
            component={OrderFlowerScreen}
            options={{ title: "Place Order" }}
          />

          <Stack.Screen
            name="Map"
            component={MapScreen}
            options={{ title: "Explore Farms" }}
          />

          <Stack.Screen
            name="MyOrders"
            component={MyOrdersScreen}
            options={{ title: "My Orders" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
