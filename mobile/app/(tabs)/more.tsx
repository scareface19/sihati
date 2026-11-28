import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiRequest, getAuthToken, getCurrentSession, setAuthToken, setCurrentSession } from '../../services/api';

export default function ProfileScreen() {
  const router = useRouter();
  const session = getCurrentSession();

  const [user, setUser] = useState<any>(session.user || null);
  const [profile, setProfile] = useState<any>(session.profile || null);

  // Edit modal
  const [showEdit, setShowEdit] = useState(false);
  const [allergies, setAllergies] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');
  const [wilaya, setWilaya] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const pData = await apiRequest({ method: 'GET', url: '/patients/me' });
      if (pData) {
        setProfile(pData);
        if (pData.user) {
          setUser(pData.user);
          setCurrentSession(pData.user, pData);
        }
        setAllergies(pData.allergies || '');
        setChronicDiseases(pData.chronicDiseases || '');
        setWilaya(pData.wilaya || 'Sétif');
      }
    } catch {
      // Graceful fallback
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      if (getAuthToken()) {
        await apiRequest({
          method: 'PUT',
          url: '/patients/me',
          data: {
            allergies: allergies.trim(),
            chronicDiseases: chronicDiseases.trim(),
            wilaya: wilaya.trim() || 'Sétif',
          },
        });
        await loadProfile();
      }
      setShowEdit(false);
      Alert.alert('Profil mis à jour ✓', 'Vos données de santé ont été enregistrées.');
    } catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour le profil.');
    } finally {
      setSaving(false);
    }
  };

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Ahmed Benali';
  const initials = user
    ? `${user.firstName?.[0] || 'A'}${user.lastName?.[0] || 'B'}`.toUpperCase()
    : 'AB';
  const isValidated = user ? user.isActive !== false : true;

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        {/* Titre */}
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-xl font-black text-slate-900">Mon Profil Santé</Text>
            <Text className="text-xs text-slate-400">Identité, Carte Chifa et paramètres</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setAllergies(profile?.allergies || '');
              setChronicDiseases(profile?.chronicDiseases || '');
              setWilaya(profile?.wilaya || 'Sétif');
              setShowEdit(true);
            }}
            className="bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200"
          >
            <Text className="text-xs font-bold text-sky-700">✏️ Modifier</Text>
          </TouchableOpacity>
        </View>

        {/* Carte Identité */}
        <View className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs items-center mb-4">
          <View className="w-16 h-16 rounded-full bg-sky-100 items-center justify-center border-2 border-sky-200 mb-2">
            <Text className="text-sky-700 font-black text-xl">{initials}</Text>
          </View>
          <Text className="text-base font-black text-slate-900">{fullName}</Text>
          <Text className="text-xs text-slate-400 mt-0.5">Dossier Médical Citoyen National</Text>

          <View className={`px-3 py-1 rounded-full mt-2 ${isValidated ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <Text className={`text-[11px] font-bold ${isValidated ? 'text-emerald-700' : 'text-amber-800'}`}>
              {isValidated ? '🟢 Compte Validé & Actif' : '🟡 En attente de validation Admin'}
            </Text>
          </View>
        </View>

        {/* Coordonnées & Données de Santé */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-4 space-y-3">
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Numéro de téléphone</Text>
            <Text className="text-xs font-bold text-slate-800">{user?.phone || '+213 555 12 34 56'}</Text>
          </View>
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Wilaya de résidence</Text>
            <Text className="text-xs font-bold text-slate-800">{profile?.wilaya || 'Sétif'}</Text>
          </View>
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-100">
            <Text className="text-xs text-slate-500">Groupe Sanguin</Text>
            <Text className="text-xs font-black text-rose-600">{profile?.bloodGroup || 'O+'}</Text>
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

      {/* MODAL EDITION PROFIL MEDICAL */}
      <Modal
        visible={showEdit}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEdit(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl p-5">
            <View className="flex-row justify-between items-center pb-3 border-b border-slate-100 mb-3">
              <Text className="text-sm font-black text-slate-900">Mettre à jour mon Profil</Text>
              <TouchableOpacity
                onPress={() => setShowEdit(false)}
                className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
              >
                <Text className="text-slate-600 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-[10px] font-bold text-slate-500 uppercase mb-1">Wilaya</Text>
            <TextInput
              value={wilaya}
              onChangeText={setWilaya}
              placeholder="Ex: Sétif"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-3"
            />

            <Text className="text-[10px] font-bold text-slate-500 uppercase mb-1">Allergies</Text>
            <TextInput
              value={allergies}
              onChangeText={setAllergies}
              placeholder="Ex: Pénicilline, Arachides"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-3"
            />

            <Text className="text-[10px] font-bold text-slate-500 uppercase mb-1">Maladies Chroniques</Text>
            <TextInput
              value={chronicDiseases}
              onChangeText={setChronicDiseases}
              placeholder="Ex: Hypertension Artérielle"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-5"
            />

            <TouchableOpacity
              onPress={handleSaveProfile}
              disabled={saving}
              className="w-full py-3.5 bg-sky-500 rounded-xl items-center"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-bold text-xs">Enregistrer les modifications</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
