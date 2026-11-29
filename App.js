import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider, useApp } from './src/AppContext';
import ToastHost from './src/ToastHost';
import { colors } from './src/theme';

import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import PickupScreen from './src/screens/PickupScreen';
import BookingScreen from './src/screens/BookingScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabIcon = (emoji) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '800', color: colors.dark },
        tabBarActiveTintColor: colors.primary,
        tabBarLabelStyle: { fontWeight: '700' },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '🚗 SmartRide', tabBarLabel: 'Home', tabBarIcon: tabIcon('🏠') }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'Ride History', tabBarIcon: tabIcon('📋') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile', tabBarIcon: tabIcon('👤') }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings', tabBarIcon: tabIcon('⚙️') }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { booting, user } = useApp();

  if (booting) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}>
        <Text style={{ fontSize: 56 }}>🚗</Text>
        <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', marginBottom: 16 }}>SmartRide</Text>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerTitleStyle: { fontWeight: '800' } }}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="Pickup" component={PickupScreen} options={{ title: '📍 Pickup & Destination' }} />
          <Stack.Screen name="Booking" component={BookingScreen} options={{ title: '🚗 Vehicle & Fare' }} />
          <Stack.Screen
            name="Tracking"
            component={TrackingScreen}
            options={({ navigation }) => ({
              title: '📡 Live Tracking',
              gestureEnabled: false,
              headerBackVisible: false,
              headerRight: () => (
                <Text onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })} style={{ color: colors.primary, fontWeight: '800' }}>🏠 Home</Text>
              ),
            })}
          />
          <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: '💳 Payment & Invoice' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <RootNavigator />
          <ToastHost />
          <StatusBar style="dark" />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
