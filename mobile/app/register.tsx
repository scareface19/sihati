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
  const [nin, setNin] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('Sétif');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const cleanNin = nin.replace(/\s+/g, '').trim();
    if (!firstName.trim() || !lastName.trim() || !cleanNin || !phone.trim() || !password.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir votre nom, prénom, NIN (Numéro d\'Identification Nationale), téléphone et mot de passe.');
      return;
    }
    if (cleanNin.length < 10 || cleanNin.length > 18) {
      Alert.alert('NIN invalide', 'Le NIN doit contenir entre 10 et 18 chiffres pour garantir l\'unicité de votre dossier national.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        nin: cleanNin,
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
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#0284C7', fontFamily: 'Cairo_700Bold' }}>← رجوع لتسجيل الدخول</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 24, fontWeight: '900', color: '#0F172A', marginBottom: 4, fontFamily: 'Cairo_900Black' }}>
          إنشاء ملف مواطني
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 24, fontFamily: 'Cairo_600SemiBold' }}>
          التسجيل الوطني صحتي • التحقق الإداري مطلوب
        </Text>

        <View style={{ backgroundColor: '#FFFFFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
          {/* Prénom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            الاسم / Prénom
          </Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Ex: Karim"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Nom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            اللقب / Nom
          </Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Ex: Belkacem"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* NIN (Numéro d'Identification Nationale) */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#0369A1', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            رقم التعريف الوطني (NIN) / Numéro d'Identification Nationale
          </Text>
          <TextInput
            value={nin}
            onChangeText={setNin}
            placeholder="Ex: 199819001234567890"
            keyboardType="number-pad"
            maxLength={18}
            style={{ borderWidth: 1, borderColor: '#7DD3FC', backgroundColor: '#F0F9FF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '700', marginBottom: 14 }}
          />

          {/* Téléphone */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            رقم الهاتف (+213) / Numéro de téléphone
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="0555 12 34 56"
            keyboardType="phone-pad"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Wilaya Selection */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            الولاية / Wilaya de résidence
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
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            فصيلة الدم / Groupe Sanguin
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
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Cairo_700Bold' }}>
            كلمة المرور / Mot de passe sécurisé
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
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', fontFamily: 'Cairo_700Bold' }}>
                تسجيل ملفي الطبي
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 18, lineHeight: 16, fontFamily: 'Cairo_400Regular' }}>
          وفقًا للقانون 18-07، سيتم تفعيل حسابك من طرف مسؤول الصحة بولايتك قبل أن يكون متاحًا للأطباء.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
