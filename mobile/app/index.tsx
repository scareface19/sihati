import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getAuthToken } from '../services/api';

export default function IndexScreen() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      router.replace('/(tabs)');
    } else {
      router.replace('/login');
    }
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#0284C7" />
    </View>
  );
}
