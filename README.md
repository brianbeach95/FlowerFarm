# FlowerFarm

FlowerFarm is a mobile application developed for ACS-5413 Mobile Development. It connects local flower farmers with customers who want to discover and purchase locally grown flowers. Farmers can manage their farm profiles, flower inventory, and customer orders. Customers can browse farms, find pickup locations on a map, and request flowers for pickup.

## Features

### Guests
- Browse registered farms and view their profiles and flower catalogs.
- Register or log in to place orders.

### Customers
- Create an account and log in.
- Browse farms, flowers, prices, and available quantities.
- Explore farm locations using an interactive Google Map.
- Place pickup orders and receive local confirmation notifications.
- View order history and real-time order status updates.

### Farmers
- Create and update farm profiles, contact information, and pictures.
- Search for a pickup address or select a location directly on the map.
- Add, edit, and delete flower listings, including pictures, prices, and quantities.
- View incoming customer orders and update their status.

Orders progress through Pending, Confirmed, Ready for Pickup, and Completed. Orders are pickup requests; payment is arranged outside the application, and inventory is managed manually by farmers.

## Technologies Used

- React Native and TypeScript
- Expo SDK 57 and Expo Development Client
- React Navigation
- Firebase Authentication
- Firebase Realtime Database
- Firebase Storage
- Google Maps via react-native-maps
- Expo Location (geocoding and reverse geocoding)
- Expo Image Picker
- Expo Notifications
- Android Studio and Android Emulator

## Getting Started

### Prerequisites

- Node.js and npm
- Android Studio with an Android SDK and a configured emulator
- JDK 17
- A Firebase project with Email/Password Authentication, Realtime Database, and Cloud Storage enabled
- A Google Maps API key with Maps SDK for Android enabled

### Installation

Clone or download the repository, open the project directory, and install dependencies:

```bash
npm install
```

### Configuration

Create a `.env` file in the project root and provide your own Google Maps API key:

```dotenv
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Configure Firebase using your own project's web app configuration in `services/firebase.ts` (or the environment variables referenced by that file). Include the Realtime Database URL and Storage bucket. Enable Email/Password authentication and configure Realtime Database and Storage security rules for the app's user roles and data paths.

Restrict the Google Maps key to Maps SDK for Android and the Android application package/signing certificate as appropriate. Never commit private credentials or local environment files. Cloud services may incur usage charges.

### Run on Android

Start the Android emulator, then run:

```bash
npx expo run:android
```

This creates and installs the development build. For subsequent JavaScript or TypeScript changes, start the development server with:

```bash
npx expo start --dev-client
```

A native rebuild is required after changing native dependencies or relevant native configuration. The application was developed and tested using an Android development build rather than relying on Expo Go.

## Project Structure

```text
FlowerFarm/
├── assets/          # App images and icons
├── components/      # Reusable UI components
├── context/         # Authentication and user profile state
├── navigation/      # Role-based navigation and route types
├── screens/         # Application screens
├── services/        # Firebase, image uploads, and notifications
├── theme/           # Shared colors, typography, and form styles
├── types/           # Shared TypeScript types
├── App.tsx
└── app.config.js
```

## Firebase Data

The Realtime Database stores user profiles, farm information, flower inventory, and orders. Firebase Storage stores farm and flower images. Authentication and security rules control access to account-specific records and management operations.

## Assignment Requirements

| Requirement | Implementation |
| --- | --- |
| Functional program | Working farmer, customer, and guest workflows |
| Main screen and three additional screen layouts | 14 screens covering authentication, browsing, maps, inventory, and ordering |
| Required components | View, Text, Image, TextInput, StyleSheet, and Button |
| Integrated map | Farmer pickup location selection and customer farm discovery |
| Local notification | Order confirmation using Expo Notifications |
| Firebase database | User profiles, farms, flower listings, and orders stored in Realtime Database |
| UI design and styling | Consistent forest green, sage, cream, and soft pink theme, reusable form styles, cards, and status indicators |

## Testing

The application was incrementally tested on an Android emulator, including authentication, farm profile updates, map interactions, image uploads, inventory CRUD operations, order placement, order status updates, and local notifications.

TypeScript validation:

```bash
npx tsc --noEmit
```

## Author

Brian Beach  
ACS-5413 Mobile Development
