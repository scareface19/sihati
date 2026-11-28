import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
        },
        tabBarActiveTintColor: '#0284c7',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      {/* 1. Accueil */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🏠' : '🏡'}</Text>
          ),
        }}
      />

      {/* 2. Dossier Médical */}
      <Tabs.Screen
        name="medical-record"
        options={{
          title: 'Dossier',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '📂' : '📁'}</Text>
          ),
        }}
      />

      {/* 3. Radar des Pharmacies de Garde */}
      <Tabs.Screen
        name="pharmacies"
        options={{
          title: 'Pharmacies',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🏥' : '💊'}</Text>
          ),
        }}
      />

      {/* 4. Médecins & Rendez-vous */}
      <Tabs.Screen
        name="appointments"
        options={{
          title: 'Médecins',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🔍' : '🔎'}</Text>
          ),
        }}
      />

      {/* 4. Profil */}
      <Tabs.Screen
        name="more"
        options={{
          title: 'Profil',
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
