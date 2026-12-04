import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          elevation: 20, // Android: on top of everything
          zIndex: 1000,
        },
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          fontFamily: 'Cairo_700Bold',
        },
      }}
    >
      {/* 1. الرئيسية / Accueil */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🏠' : '🏡'}</Text>
          ),
        }}
      />

      {/* 2. الملف الطبي / Dossier Médical */}
      <Tabs.Screen
        name="medical-record"
        options={{
          title: 'الملف',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '📂' : '📁'}</Text>
          ),
        }}
      />

      {/* 3. الصيدليات / Pharmacies */}
      <Tabs.Screen
        name="pharmacies"
        options={{
          title: 'الصيدليات',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🏥' : '💊'}</Text>
          ),
        }}
      />

      {/* 4. الأطباء / Médecins */}
      <Tabs.Screen
        name="appointments"
        options={{
          title: 'الأطباء',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🔍' : '🔎'}</Text>
          ),
        }}
      />

      {/* 5. ملفي / Profil */}
      <Tabs.Screen
        name="more"
        options={{
          title: 'ملفي',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '👤' : '👥'}</Text>
          ),
        }}
      />

      {/* Hidden helper screens */}
      <Tabs.Screen
        name="medications"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
