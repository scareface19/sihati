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
  RefreshControl,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import {
  CreditCard,
  AlertTriangle,
  LogOut,
  Edit3,
  ShieldCheck,
  X,
  HeartPulse,
  Phone,
  MapPin,
  Fingerprint,
  Lock,
  Globe,
  Users,
  Activity,
  Camera,
} from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, getCurrentSession, setAuthToken, setCurrentSession, uploadDocumentFile } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const PROFILE_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    editBtn: string;
    citizenSub: string;
    activeAccount: string;
    pendingAccount: string;
    clinicalTitle: string;
    weightLabel: string;
    heightLabel: string;
    allergiesLabel: string;
    chronicLabel: string;
    none: string;
    adminTitle: string;
    ninLabel: string;
    phoneLabel: string;
    wilayaLabel: string;
    communeLabel: string;
    bloodLabel: string;
    lawLabel: string;
    lawBadge: string;
    otpLabel: string;
    otpValue: string;
    langLabel: string;
    chifaBtn: string;
    sosBtn: string;
    logoutBtn: string;
    logoutTitle: string;
    logoutConfirm: string;
    cancel: string;
    modalTitle: string;
    saveBtn: string;
    savedTitle: string;
    savedMsg: string;
    errMsg: string;
  }
> = {
  ar: {
    title: 'ملفي الصحي الشخصي',
    subtitle: 'الهوية الوطنية، المؤشرات الحيوية والإعدادات',
    editBtn: 'تعديل',
    citizenSub: 'الملف الطبي الوطني للمواطن',
    activeAccount: 'حساب مفعّل ومصادق عليه',
    pendingAccount: 'في انتظار مصادقة الإدارة',
    clinicalTitle: 'الملخص السريري والطوارئ',
    weightLabel: 'الوزن (كلغ)',
    heightLabel: 'الطول (سم)',
    allergiesLabel: 'الحساسية',
    chronicLabel: 'الأمراض المزمنة',
    none: 'لا توجد',
    adminTitle: 'البيانات الإدارية والأمنية',
    ninLabel: 'رقم التعريف الوطني (NIN)',
    phoneLabel: 'رقم الهاتف',
    wilayaLabel: 'الولاية',
    communeLabel: 'البلدية',
    bloodLabel: 'فصيلة الدم',
    lawLabel: 'حماية المعطيات (قانون 18-07)',
    lawBadge: 'مطابق ANPDP',
    otpLabel: 'موافقة فتح الملف',
    otpValue: 'OTP مفعّل',
    langLabel: 'لغة التطبيق',
    chifaBtn: 'بطاقة الطوارئ الذكية 3D',
    sosBtn: 'طوارئ SOS',
    logoutBtn: 'تسجيل الخروج الآمن',
    logoutTitle: 'تسجيل الخروج',
    logoutConfirm: 'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
    cancel: 'إلغاء',
    modalTitle: 'تحديث بياناتي الصحية',
    saveBtn: 'حفظ التعديلات',
    savedTitle: 'تم التحديث ✓',
    savedMsg: 'تم حفظ بياناتك الصحية بنجاح.',
    errMsg: 'تعذر تحديث الملف الشخصي.',
  },
  fr: {
    title: 'Mon Profil Santé',
    subtitle: 'Identité nationale, constantes et paramètres',
    editBtn: 'Modifier',
    citizenSub: 'Dossier Médical Citoyen National',
    activeAccount: 'Compte Validé & Actif',
    pendingAccount: 'En attente de validation Admin',
    clinicalTitle: 'Résumé Clinique & Urgence',
    weightLabel: 'Poids (kg)',
    heightLabel: 'Taille (cm)',
    allergiesLabel: 'Allergies',
    chronicLabel: 'Maladies Chroniques',
    none: 'Aucune',
    adminTitle: 'Informations & Sécurité',
    ninLabel: "Numéro d'Identification (NIN)",
    phoneLabel: 'Numéro de téléphone',
    wilayaLabel: 'Wilaya',
    communeLabel: 'Commune',
    bloodLabel: 'Groupe Sanguin',
    lawLabel: 'Protection des Données (Loi 18-07)',
    lawBadge: 'Conforme ANPDP',
    otpLabel: 'Consentement Dossier Médical',
    otpValue: 'OTP Actif',
    langLabel: "Langue de l'application",
    chifaBtn: "Carte d'Urgence 3D",
    sosBtn: 'Urgence SOS',
    logoutBtn: 'Déconnexion Sécurisée',
    logoutTitle: 'Déconnexion',
    logoutConfirm: 'Êtes-vous sûr de vouloir vous déconnecter ?',
    cancel: 'Annuler',
    modalTitle: 'Mettre à jour mon Profil',
    saveBtn: 'Enregistrer les modifications',
    savedTitle: 'Profil mis à jour ✓',
    savedMsg: 'Vos données de santé ont été enregistrées.',
    errMsg: 'Impossible de mettre à jour le profil.',
  },
  en: {
    title: 'My Health Profile',
    subtitle: 'National ID, vitals & account settings',
    editBtn: 'Edit',
    citizenSub: 'National Citizen Medical Record',
    activeAccount: 'Validated & Active Account',
    pendingAccount: 'Pending Admin Approval',
    clinicalTitle: 'Clinical & Emergency Summary',
    weightLabel: 'Weight (kg)',
    heightLabel: 'Height (cm)',
    allergiesLabel: 'Allergies',
    chronicLabel: 'Chronic Conditions',
    none: 'None',
    adminTitle: 'Administrative & Security',
    ninLabel: 'National ID (NIN)',
    phoneLabel: 'Phone Number',
    wilayaLabel: 'Wilaya',
    communeLabel: 'Commune',
    bloodLabel: 'Blood Group',
    lawLabel: 'Data Protection (Law 18-07)',
    lawBadge: 'ANPDP Compliant',
    otpLabel: 'Medical Record Consent',
    otpValue: 'OTP Active',
    langLabel: 'App Language',
    chifaBtn: 'Smart Emergency Card',
    sosBtn: 'SOS Emergency',
    logoutBtn: 'Secure Sign Out',
    logoutTitle: 'Sign Out',
    logoutConfirm: 'Are you sure you want to sign out?',
    cancel: 'Cancel',
    modalTitle: 'Update Health Profile',
    saveBtn: 'Save Changes',
    savedTitle: 'Profile Updated ✓',
    savedMsg: 'Your health data has been saved.',
    errMsg: 'Unable to update profile.',
  },
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lang, setLang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = PROFILE_COPY[lang];
  const session = getCurrentSession();

  const [user, setUser] = useState<any>(session.user || null);
  const [profile, setProfile] = useState<any>(session.profile || null);
  const [refreshing, setRefreshing] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [wilaya, setWilaya] = useState('');
  const [commune, setCommune] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [allergies, setAllergies] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePickPhoto = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['image/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets || res.assets.length === 0) return;
      const asset = res.assets[0];
      setUploadingPhoto(true);
      const formData = new FormData();
      if ((asset as any).file) {
        formData.append('file', (asset as any).file);
      } else {
        formData.append('file', {
          uri: asset.uri,
          name: asset.name || 'avatar.jpg',
          type: asset.mimeType || 'image/jpeg',
        } as any);
      }
      const updated = await uploadDocumentFile('/patients/me/photo', formData);
      if (updated) {
        setProfile(updated);
        if (updated.user) {
          setUser(updated.user);
          setCurrentSession(updated.user, updated);
        } else {
          setCurrentSession(user, updated);
        }
      }
      Alert.alert('✓', lang === 'ar' ? 'تم تحديث صورتك الشخصية بنجاح.' : 'Photo de profil mise à jour.');
    } catch {
      Alert.alert(lang === 'ar' ? 'خطأ' : 'Erreur', lang === 'ar' ? 'تعذر رفع الصورة.' : "Impossible d'envoyer la photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const syncFormFields = (pData: any) => {
    setWilaya(pData?.wilaya || 'Sétif');
    setCommune(pData?.commune || '');
    setBloodGroup(pData?.bloodGroup || 'O+');
    setWeightKg(pData?.weightKg ? String(pData.weightKg) : '');
    setHeightCm(pData?.heightCm ? String(pData.heightCm) : '');
    setAllergies(pData?.allergies || '');
    setChronicDiseases(pData?.chronicDiseases || '');
  };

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
        syncFormFields(pData);
      }
    } catch {
      // Keep cached session
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      if (getAuthToken()) {
        const payload: Record<string, any> = {
          wilaya: wilaya.trim() || 'Sétif',
          commune: commune.trim() || undefined,
          bloodGroup,
          allergies: allergies.trim(),
          chronicDiseases: chronicDiseases.trim(),
        };
        const w = Number(weightKg);
        const h = Number(heightCm);
        if (!Number.isNaN(w) && w > 0) payload.weightKg = w;
        if (!Number.isNaN(h) && h > 0) payload.heightCm = h;

        await apiRequest({
          method: 'PUT',
          url: '/patients/me',
          data: payload,
        });
        await loadProfile();
      }
      setShowEdit(false);
      Alert.alert(copy.savedTitle, copy.savedMsg);
    } catch (err: any) {
      Alert.alert(lang === 'ar' ? 'خطأ' : 'Erreur', err?.response?.data?.message || copy.errMsg);
    } finally {
      setSaving(false);
    }
  };

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'المريض';
  const initials = user
    ? `${user.firstName?.[0] || 'م'}${user.lastName?.[0] || 'ب'}`.toUpperCase()
    : 'MB';
  const isValidated = user ? user.isActive !== false : true;

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Institutional Emerald Header */}
      <View
        style={{
          backgroundColor: '#064E3B',
          paddingHorizontal: 16,
          paddingTop: Math.max(insets.top, 20) + 10,
          paddingBottom: 18,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
        }}
      >
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.title}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#A7F3D0', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.subtitle}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              syncFormFields(profile);
              setShowEdit(true);
            }}
            style={{
              backgroundColor: '#10B981',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 12,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Edit3 color="#FFFFFF" size={14} />
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.editBtn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {/* Identity Card */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 22,
            padding: 18,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            marginBottom: 14,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <TouchableOpacity
            onPress={handlePickPhoto}
            disabled={uploadingPhoto}
            style={{
              width: 68,
              height: 68,
              borderRadius: 22,
              backgroundColor: '#ECFDF5',
              borderWidth: 2,
              borderColor: '#10B981',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {uploadingPhoto ? (
              <ActivityIndicator color="#059669" />
            ) : profile?.photoUrl ? (
              <Image
                source={{ uri: profile.photoUrl.startsWith('http') ? profile.photoUrl : `${API_URL}${profile.photoUrl}` }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <Text style={{ fontSize: 20, fontWeight: '900', color: '#065F46', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {initials}
              </Text>
            )}
            <View
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                backgroundColor: '#059669',
                borderRadius: 10,
                padding: 4,
                borderWidth: 1.5,
                borderColor: '#FFFFFF',
              }}
            >
              <Camera color="#FFFFFF" size={11} />
            </View>
          </TouchableOpacity>

          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {fullName}
            </Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {copy.citizenSub}
            </Text>
            <View
              style={{
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: isValidated ? '#ECFDF5' : '#FFFBEB',
                  paddingHorizontal: 9,
                  paddingVertical: 4,
                  borderRadius: 8,
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <ShieldCheck color={isValidated ? '#059669' : '#D97706'} size={12} />
                <Text style={{ fontSize: 10, fontWeight: '800', color: isValidated ? '#065F46' : '#92400E', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {isValidated ? copy.activeAccount : copy.pendingAccount}
                </Text>
              </View>
              <View style={{ backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, fontWeight: '900', color: '#DC2626' }}>
                  {profile?.bloodGroup || 'O+'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Clinical Summary Card */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#D1FAE5',
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <HeartPulse color="#059669" size={16} />
            <Text style={{ fontSize: 13, fontWeight: '900', color: '#064E3B', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.clinicalTitle}
            </Text>
          </View>

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8, marginBottom: 10 }}>
            <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>{copy.weightLabel}</Text>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', marginTop: 2 }}>
                {profile?.weightKg ? `${profile.weightKg} kg` : '—'}
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>{copy.heightLabel}</Text>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', marginTop: 2 }}>
                {profile?.heightCm ? `${profile.heightCm} cm` : '—'}
              </Text>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <View style={{ backgroundColor: '#FFF1F2', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#FECDD3', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: '#BE123C', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.allergiesLabel}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#881337', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {profile?.allergies || copy.none}
              </Text>
            </View>
            <View style={{ backgroundColor: '#FFFBEB', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#FDE68A', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: '#B45309', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.chronicLabel}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#78350F', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {profile?.chronicDiseases || copy.none}
              </Text>
            </View>
          </View>
        </View>

        {/* Administrative & Security Details */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            marginBottom: 14,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            {copy.adminTitle}
          </Text>

          {[
            { icon: Fingerprint, label: copy.ninLabel, value: profile?.nin || '—', mono: true },
            { icon: Phone, label: copy.phoneLabel, value: user?.phone || '—', mono: true },
            {
              icon: MapPin,
              label: copy.wilayaLabel,
              value: [profile?.wilaya || 'Sétif', profile?.commune].filter(Boolean).join(' • '),
            },
            { icon: Lock, label: copy.otpLabel, value: copy.otpValue, accent: '#059669' },
          ].map((row, idx) => {
            const Icon = row.icon;
            return (
              <View
                key={idx}
                style={{
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: '#F1F5F9',
                }}
              >
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
                  <Icon color="#64748B" size={14} />
                  <Text style={{ fontSize: 12, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    {row.label}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '800',
                    color: row.accent || '#0F172A',
                    ...(row.mono ? {} : fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {row.value}
                </Text>
              </View>
            );
          })}

          <View
            style={{
              flexDirection: isRTL ? 'row-reverse' : 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
              <ShieldCheck color="#64748B" size={14} />
              <Text style={{ fontSize: 12, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.lawLabel}
              </Text>
            </View>
            <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.lawBadge}
              </Text>
            </View>
          </View>

          {/* Language Selector */}
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
              <Globe color="#64748B" size={14} />
              <Text style={{ fontSize: 12, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.langLabel}
              </Text>
            </View>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: '#F1F5F9', padding: 4, borderRadius: 12, gap: 4 }}>
              {(['ar', 'fr', 'en'] as MobileLang[]).map((l) => (
                <TouchableOpacity
                  key={l}
                  onPress={() => setLang(l)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 8,
                    backgroundColor: lang === l ? '#059669' : 'transparent',
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '800', color: lang === l ? '#FFFFFF' : '#475569', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {l === 'ar' ? 'عربي' : l.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Family Account & Daily Health Habits */}
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, marginBottom: 12 }}>
          <TouchableOpacity
            onPress={() => router.push('/family-account')}
            style={{ flex: 1, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', padding: 14, borderRadius: 18, alignItems: 'center', gap: 6 }}
          >
            <Users color="#1D4ED8" size={20} />
            <Text style={{ color: '#1E3A8A', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'حساب العائلة' : lang === 'en' ? 'Family Account' : 'Compte Famille'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/health-habits')}
            style={{ flex: 1, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', padding: 14, borderRadius: 18, alignItems: 'center', gap: 6 }}
          >
            <Activity color="#059669" size={20} />
            <Text style={{ color: '#065F46', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'العادات الصحية' : lang === 'en' ? 'Health Habits' : 'Habitudes Santé'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => router.push('/self-care')}
          style={{ backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', padding: 14, borderRadius: 18, alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 8, marginBottom: 12 }}
        >
          <ShieldCheck color="#D97706" size={18} />
          <Text style={{ color: '#92400E', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {lang === 'ar' ? 'العناية الذاتية (مكملات، فيتامينات وأعشاب)' : lang === 'en' ? 'Self-Care (Supplements & OTC)' : 'Auto-soins (Compléments, vitamines & sans ordonnance)'}
          </Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, marginBottom: 14 }}>
          <TouchableOpacity
            onPress={() => router.push('/chifa-card')}
            style={{ flex: 1, backgroundColor: '#065F46', padding: 16, borderRadius: 18, alignItems: 'center', gap: 6 }}
          >
            <CreditCard color="#FFFFFF" size={22} />
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.chifaBtn}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/emergency-sos')}
            style={{ flex: 1, backgroundColor: '#E11D48', padding: 16, borderRadius: 18, alignItems: 'center', gap: 6 }}
          >
            <AlertTriangle color="#FFFFFF" size={22} />
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.sosBtn}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert(copy.logoutTitle, copy.logoutConfirm, [
              { text: copy.cancel, style: 'cancel' },
              {
                text: copy.logoutTitle,
                style: 'destructive',
                onPress: () => {
                  setAuthToken(null);
                  router.replace('/login');
                },
              },
            ])
          }
          style={{
            width: '100%',
            paddingVertical: 14,
            backgroundColor: '#FFF1F2',
            borderWidth: 1,
            borderColor: '#FECDD3',
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: isRTL ? 'row-reverse' : 'row',
            gap: 8,
          }}
        >
          <LogOut color="#BE123C" size={16} />
          <Text style={{ color: '#BE123C', fontWeight: '800', fontSize: 12, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {copy.logoutBtn}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEdit} animationType="slide" transparent onRequestClose={() => setShowEdit(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <ScrollView
            style={{ maxHeight: '88%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
            contentContainerStyle={{ padding: 20 }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 14 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {copy.modalTitle}
              </Text>
              <TouchableOpacity onPress={() => setShowEdit(false)} style={{ padding: 4 }}>
                <X color="#64748B" size={18} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.wilayaLabel}
                </Text>
                <TextInput
                  value={wilaya}
                  onChangeText={setWilaya}
                  placeholder="Sétif"
                  style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.communeLabel}
                </Text>
                <TextInput
                  value={commune}
                  onChangeText={setCommune}
                  placeholder={lang === 'ar' ? 'سطيف' : 'Sétif'}
                  style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
                />
              </View>
            </View>

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.bloodLabel}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setBloodGroup(bg)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 10,
                    backgroundColor: bloodGroup === bg ? '#DC2626' : '#F1F5F9',
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '800', color: bloodGroup === bg ? '#FFFFFF' : '#475569' }}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.weightLabel}
                </Text>
                <TextInput
                  value={weightKg}
                  onChangeText={setWeightKg}
                  keyboardType="numeric"
                  placeholder="72"
                  style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.heightLabel}
                </Text>
                <TextInput
                  value={heightCm}
                  onChangeText={setHeightCm}
                  keyboardType="numeric"
                  placeholder="175"
                  style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
                />
              </View>
            </View>

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.allergiesLabel}
            </Text>
            <TextInput
              value={allergies}
              onChangeText={setAllergies}
              placeholder={lang === 'ar' ? 'مثال: البنسلين' : 'Ex: Pénicilline'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 12, textAlign: isRTL ? 'right' : 'left' }}
            />

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 4, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.chronicLabel}
            </Text>
            <TextInput
              value={chronicDiseases}
              onChangeText={setChronicDiseases}
              placeholder={lang === 'ar' ? 'مثال: السكري أو ارتفاع الضغط' : 'Ex: Diabète, Hypertension'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 18, textAlign: isRTL ? 'right' : 'left' }}
            />

            <TouchableOpacity
              onPress={handleSaveProfile}
              disabled={saving}
              style={{ width: '100%', paddingVertical: 14, backgroundColor: '#059669', borderRadius: 14, alignItems: 'center' }}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.saveBtn}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
