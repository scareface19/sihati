import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, Platform, AppState } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import { useFonts } from 'expo-font';
import {
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
  Cairo_900Black,
} from '@expo-google-fonts/cairo';
import { MobileLanguageProvider, useMobileLanguage } from '../services/i18n';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_900Black,
    'Cairo-Regular': Cairo_400Regular,
    'Cairo-SemiBold': Cairo_600SemiBold,
    'Cairo-Bold': Cairo_700Bold,
    'Cairo-Black': Cairo_900Black,
  });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const hideNavBar = async () => {
      try {
        await NavigationBar.setPositionAsync('absolute');
        await NavigationBar.setBackgroundColorAsync('#ffffff00');
        await NavigationBar.setBehaviorAsync('overlay-swipe');
        await NavigationBar.setVisibilityAsync('hidden');
      } catch {
        // ignore if unsupported
      }
    };
    hideNavBar();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') hideNavBar();
    });
    return () => sub.remove();
  }, []);

  if (!fontsLoaded && !fontError && !timedOut) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#064E3B' }}>
        <ActivityIndicator size="large" color="#6EE7B7" />
        <Text style={{ marginTop: 12, color: '#D1FAE5', fontSize: 14, fontWeight: '700' }}>
          Reayati • جاري التحميل...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <MobileLanguageProvider>
        <RootNavigator />
      </MobileLanguageProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { fontBold } = useMobileLanguage();
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <Stack
        id={undefined}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#f8fafc' },
          headerTitleStyle: fontBold ? { fontFamily: fontBold } : undefined,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="pending-validation" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="dossier-cardiologie"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="emergency-sos"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="doctors-search"
          options={{
            headerShown: true,
            title: 'البحث عن طبيب • Médecins',
            headerBackTitle: 'رجوع',
          }}
        />
        <Stack.Screen
          name="pharmacies-radar"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="chifa-card"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="traceability"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="family-account"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="health-habits"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="self-care"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ai-assistant"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </View>
  );
}
