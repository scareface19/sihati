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
  Modal,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest, setAuthToken, setCurrentSession } from '../services/api';
import { useMobileLanguage, type MobileLang } from '../services/i18n';
import { WILAYAS_69 } from '../constants/wilayas';

const REG_COPY: Record<
  MobileLang,
  {
    back: string;
    title: string;
    sub: string;
    firstName: string;
    lastName: string;
    nin: string;
    phone: string;
    wilaya: string;
  }
> = {
  ar: {
    back: '← رجوع لتسجيل الدخول',
    title: 'إنشاء ملف مواطني',
    sub: 'التسجيل الوطني رعايتي • مصادقة الإدارة مطلوبة',
    firstName: 'الاسم',
    lastName: 'اللقب',
    nin: 'رقم التعريف الوطني (NIN) - إجباري',
    phone: 'رقم الهاتف (+213)',
    wilaya: 'الولاية',
  },
  fr: {
    back: '← Retour à la connexion',
    title: 'Créer mon compte Citoyen',
    sub: 'Inscription Reayati • Validation admin requise',
    firstName: 'Prénom',
    lastName: 'Nom',
    nin: "Numéro d'Identification Nationale (NIN) *",
    phone: 'Numéro de téléphone (+213)',
    wilaya: 'Wilaya de résidence',
  },
  en: {
    back: '← Back to login',
    title: 'Create Citizen Account',
    sub: 'Reayati National Registration • Admin approval required',
    firstName: 'First Name',
    lastName: 'Last Name',
    nin: 'National Identification Number (NIN) *',
    phone: 'Phone Number (+213)',
    wilaya: 'Wilaya',
  },
};

const BLOOD_GROUPS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

export default function RegisterScreen() {
  const router = useRouter();
  const { lang, dir, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const regCopy = REG_COPY[lang];
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nin, setNin] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('Sétif');
  const [showWilayaModal, setShowWilayaModal] = useState(false);
  const [wilayaSearch, setWilayaSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedWilayaObj = WILAYAS_69.find((w) => w.nameFr === wilaya) || WILAYAS_69[18];
  const filteredWilayas = WILAYAS_69.filter((w) => {
    const q = wilayaSearch.trim().toLowerCase();
    if (!q) return true;
    return w.code.includes(q) || w.nameFr.toLowerCase().includes(q) || w.nameAr.includes(q);
  });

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
      style={{ flex: 1, backgroundColor: '#F8FAFC', direction: dir }}
    >
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 40 }}>
        {/* En-tête */}
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.back}
          </Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 24, fontWeight: '900', color: '#0F172A', marginBottom: 4, ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
          {regCopy.title}
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 24, ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
          {regCopy.sub}
        </Text>

        <View style={{ backgroundColor: '#FFFFFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
          {/* Prénom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.firstName}
          </Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Karim"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Nom */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.lastName}
          </Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Belkacem"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* NIN (Numéro d'Identification Nationale) */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#065F46', textTransform: 'uppercase', marginBottom: 6, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.nin}
          </Text>
          <TextInput
            value={nin}
            onChangeText={setNin}
            placeholder="199819001234567890"
            keyboardType="number-pad"
            maxLength={18}
            style={{ borderWidth: 1, borderColor: '#A7F3D0', backgroundColor: '#ECFDF5', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '700', marginBottom: 14 }}
          />

          {/* Téléphone */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.phone}
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="0555 12 34 56"
            keyboardType="phone-pad"
            style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '600', marginBottom: 14 }}
          />

          {/* Wilaya Selection (69 Wilayas) */}
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 6, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {regCopy.wilaya} (69)
          </Text>
          <TouchableOpacity
            onPress={() => setShowWilayaModal(true)}
            style={{
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: '#F8FAFC',
              marginBottom: 14,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {selectedWilayaObj.code} - {lang === 'ar' ? selectedWilayaObj.nameAr : selectedWilayaObj.nameFr}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>▼</Text>
          </TouchableOpacity>

          <Modal visible={showWilayaModal} animationType="slide" transparent onRequestClose={() => setShowWilayaModal(false)}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
              <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', padding: 18, direction: dir }}>
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    {lang === 'ar' ? 'اختر الولاية (69 ولاية)' : 'Choisir la Wilaya (69 wilayas)'}
                  </Text>
                  <TouchableOpacity onPress={() => setShowWilayaModal(false)} style={{ padding: 6 }}>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#64748B' }}>✕</Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  value={wilayaSearch}
                  onChangeText={setWilayaSearch}
                  placeholder={lang === 'ar' ? 'ابحث بالرقم أو الاسم...' : 'Rechercher par code ou nom...'}
                  style={{
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 13,
                    marginBottom: 10,
                    textAlign: isRTL ? 'right' : 'left',
                  }}
                />
                <FlatList
                  data={filteredWilayas}
                  keyExtractor={(item) => item.code}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => {
                        setWilaya(item.nameFr);
                        setShowWilayaModal(false);
                        setWilayaSearch('');
                      }}
                      style={{
                        paddingVertical: 12,
                        paddingHorizontal: 12,
                        borderBottomWidth: 1,
                        borderBottomColor: '#F1F5F9',
                        flexDirection: isRTL ? 'row-reverse' : 'row',
                        justifyContent: 'space-between',
                        backgroundColor: wilaya === item.nameFr ? '#ECFDF5' : '#FFFFFF',
                        borderRadius: 8,
                      }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                        {item.code} • {lang === 'ar' ? item.nameAr : item.nameFr}
                      </Text>
                      <Text style={{ fontSize: 12, color: '#64748B' }}>
                        {lang === 'ar' ? item.nameFr : item.nameAr}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </View>
          </Modal>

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
