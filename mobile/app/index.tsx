import React from 'react';
import { Redirect } from 'expo-router';
import { getAuthToken } from '../services/api';

export default function IndexScreen() {
  const token = getAuthToken();
  return <Redirect href={token ? '/(tabs)' : '/login'} />;
}
