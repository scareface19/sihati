import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { setAuthToken } from '../../services/api';

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        {/* Titre */}
        <View className="mb-4">
          <Text className="text-xl font-black text-slate-900">Mon Profil Santé</Text>
          <Text className="text-xs text-slate-400">Identité, Carte Chifa et paramètres</Text>
        </View>

        {/* Carte Identité */}
        <View className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs items-center mb-4">
          <View className="w-16 h-16 rounded-full bg-sky-100 items-center justify-center border-2 border-sky-200 mb-2">
            <Text className="text-sky-700 font-black text-xl">AB</Text>
          </View>
          <Text className="text-base font-black text-slate-900">Ahmed Benali</Text>
          <Text className="text-xs text-slate-400">Né le 14/05/1964 (62 ans)</Text>
          <View className="bg-sky-50 px-3 py-1 rounded-full mt-2">
            <Text className="text-xs font-mono font-bold text-sky-700">
              Chifa : 1964 1605 2800 4512
            </Text>
          </View>
        </View>

        {/* Coordonnées & Données de Santé */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-4 space-y-3">
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Numéro de téléphone</Text>
            <Text className="text-xs font-bold text-slate-800">+213 555 12 34 56</Text>
          </View>
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Wilaya de résidence</Text>
            <Text className="text-xs font-bold text-slate-800">Alger (16)</Text>
          </View>
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Protection des Données (Loi 18-07)</Text>
            <View className="bg-emerald-50 px-2 py-0.5 rounded-md">
              <Text className="text-[10px] font-bold text-emerald-700">Conforme ANPDP</Text>
            </View>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-xs text-slate-500">Consentement Dossier Médical</Text>
            <Text className="text-xs font-bold text-emerald-600">OTP Actif (2h)</Text>
          </View>
        </View>

        {/* Accès Rapide Carte Chifa 3D & SOS */}
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity
            onPress={() => router.push('/chifa-card')}
            className="flex-1 bg-emerald-700 p-4 rounded-2xl items-center"
          >
            <Text className="text-xl mb-1">💳</Text>
            <Text className="text-white text-xs font-bold">Carte Chifa 3D</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/emergency-sos')}
            className="flex-1 bg-rose-600 p-4 rounded-2xl items-center"
          >
            <Text className="text-xl mb-1">🚨</Text>
            <Text className="text-white text-xs font-bold">Urgence SOS</Text>
          </TouchableOpacity>
        </View>

        {/* Déconnexion */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              'Déconnexion',
              'Êtes-vous sûr de vouloir vous déconnecter ?',
              [
                { text: 'Annuler', style: 'cancel' },
                {
                  text: 'Déconnexion',
                  style: 'destructive',
                  onPress: () => {
                    setAuthToken(null);
                    router.replace('/login');
                  },
                },
              ]
            )
          }
          className="w-full py-3.5 bg-rose-50 rounded-2xl items-center mb-6"
        >
          <Text className="text-rose-700 font-bold text-xs">Déconnexion Sécurisée</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
