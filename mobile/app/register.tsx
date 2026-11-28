import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest, setAuthToken, setCurrentSession } from '../services/api';

const WILAYAS = ['Sétif (19)', 'Alger (16)', 'Oran (31)', 'Constantine (25)', 'Batna (05)', 'Annaba (23)', 'Blida (09)'];
const BLOOD_GROUPS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

export default function RegisterScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('Sétif');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !password.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir votre nom, prénom, numéro de téléphone et mot de passe.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        wilaya: wilaya.replace(/\s*\(.*\)/, '').trim(),
        bloodGroup,
        password,
        role: 'PATIENT',
      };

      const data = await apiRequest({
        method: 'POST',
        url: '/auth/register',
        data: payload,
      });

      if (data?.accessToken) {
        setAuthToken(data.accessToken);
        setCurrentSession(data.user);
      }

      router.replace({
        pathname: '/pending-validation',
        params: {
          name: `${firstName} ${lastName}`,
          phone,
          wilaya,
        },
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Erreur lors de l'enregistrement du compte.";
      Alert.alert("Échec de l'inscription", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
    >
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 40 }}>
        {/* En-tête */}
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#0284C7' }}>← Retour Connexion</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 24, fontWeight: '900', color: '#0F172A', marginBottom: 4 }}>
          Créer un Dossier Citoyen
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 24 }}>
          Enregistrement national Sihati • Validation administrative requise
        </Text>

        <View style={{ backgroundColor: '#FFFFFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
          {/* Prénom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Prénom / الاسم
          </Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Ex: Karim"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Nom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Nom / اللقب
          </Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Ex: Belkacem"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Téléphone */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Numéro de téléphone / رقم الهاتف (+213)
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="0555 12 34 56"
            keyboardType="phone-pad"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Wilaya Selection */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Wilaya de résidence / الولاية
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', marginBottom: 14 }}>
            {WILAYAS.map((w) => (
              <TouchableOpacity
                key={w}
                onPress={() => setWilaya(w)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: wilaya === w ? '#0284C7' : '#F1F5F9',
                  marginRight: 8,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '800', color: wilaya === w ? '#FFFFFF' : '#475569' }}>
                  {w}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Groupe Sanguin */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Groupe Sanguin / فصيلة الدم
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {BLOOD_GROUPS.map((bg) => (
              <TouchableOpacity
                key={bg}
                onPress={() => setBloodGroup(bg)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: bloodGroup === bg ? '#DC2626' : '#FEE2E2',
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '900', color: bloodGroup === bg ? '#FFFFFF' : '#991B1B' }}>
                  {bg}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Mot de passe */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
            Mot de passe sécurisé / كلمة المرور
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 20 }}
          />

          {/* Bouton Inscription */}
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={{ backgroundColor: '#0284C7', paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
                Enregistrer mon Dossier Médical
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 18, lineHeight: 16 }}>
          Conformément à la Loi 18-07, votre compte sera activé par l'administrateur de santé de votre wilaya avant d'être accessible aux médecins.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
