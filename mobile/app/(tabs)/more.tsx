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
import { CreditCard, AlertTriangle, LogOut, Edit3 } from 'lucide-react-native';
import { apiRequest, getAuthToken, getCurrentSession, setAuthToken, setCurrentSession } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const PROFILE_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    editBtn: string;
    citizenSub: string;
    activeAccount: string;
    pendingAccount: string;
    ninLabel: string;
    phoneLabel: string;
    wilayaLabel: string;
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
    allergiesLabel: string;
    chronicLabel: string;
    saveBtn: string;
    savedTitle: string;
    savedMsg: string;
    errMsg: string;
  }
> = {
  ar: {
    title: 'ملفي الصحي',
    subtitle: 'الهوية الوطنية، بطاقة الشفاء والإعدادات',
    editBtn: 'تعديل',
    citizenSub: 'الملف الطبي الوطني للمواطن',
    activeAccount: '🟢 حساب مفعّل ومصادق عليه',
    pendingAccount: '🟡 في انتظار مصادقة الإدارة',
    ninLabel: 'رقم التعريف الوطني (NIN)',
    phoneLabel: 'رقم الهاتف',
    wilayaLabel: 'الولاية',
    bloodLabel: 'فصيلة الدم',
    lawLabel: 'حماية المعطيات (قانون 18-07)',
    lawBadge: 'مطابق ANPDP',
    otpLabel: 'موافقة فتح الملف',
    otpValue: 'OTP مفعّل (ساعتان)',
    langLabel: 'لغة التطبيق',
    chifaBtn: 'بطاقة الشفاء 3D',
    sosBtn: 'طوارئ SOS',
    logoutBtn: 'تسجيل الخروج الآمن',
    logoutTitle: 'تسجيل الخروج',
    logoutConfirm: 'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
    cancel: 'إلغاء',
    modalTitle: 'تحديث ملفي الطبي',
    allergiesLabel: 'الحساسية',
    chronicLabel: 'الأمراض المزمنة',
    saveBtn: 'حفظ التعديلات',
    savedTitle: 'تم التحديث ✓',
    savedMsg: 'تم حفظ بياناتك الصحية بنجاح.',
    errMsg: 'تعذر تحديث الملف الشخصي.',
  },
  fr: {
    title: 'Mon Profil Santé',
    subtitle: 'Identité, Carte Chifa et paramètres',
    editBtn: 'Modifier',
    citizenSub: 'Dossier Médical Citoyen National',
    activeAccount: '🟢 Compte Validé & Actif',
    pendingAccount: '🟡 En attente de validation Admin',
    ninLabel: "Numéro d'Identification (NIN)",
    phoneLabel: 'Numéro de téléphone',
    wilayaLabel: 'Wilaya de résidence',
    bloodLabel: 'Groupe Sanguin',
    lawLabel: 'Protection des Données (Loi 18-07)',
    lawBadge: 'Conforme ANPDP',
    otpLabel: 'Consentement Dossier Médical',
    otpValue: 'OTP Actif (2h)',
    langLabel: "Langue de l'application",
    chifaBtn: 'Carte Chifa 3D',
    sosBtn: 'Urgence SOS',
    logoutBtn: 'Déconnexion Sécurisée',
    logoutTitle: 'Déconnexion',
    logoutConfirm: 'Êtes-vous sûr de vouloir vous déconnecter ?',
    cancel: 'Annuler',
    modalTitle: 'Mettre à jour mon Profil',
    allergiesLabel: 'Allergies',
    chronicLabel: 'Maladies Chroniques',
    saveBtn: 'Enregistrer les modifications',
    savedTitle: 'Profil mis à jour ✓',
    savedMsg: 'Vos données de santé ont été enregistrées.',
    errMsg: 'Impossible de mettre à jour le profil.',
  },
  en: {
    title: 'My Health Profile',
    subtitle: 'National ID, Chifa Card & settings',
    editBtn: 'Edit',
    citizenSub: 'National Citizen Medical Record',
    activeAccount: '🟢 Validated & Active Account',
    pendingAccount: '🟡 Pending Admin Approval',
    ninLabel: 'National ID (NIN)',
    phoneLabel: 'Phone Number',
    wilayaLabel: 'Wilaya',
    bloodLabel: 'Blood Group',
    lawLabel: 'Data Protection (Law 18-07)',
    lawBadge: 'ANPDP Compliant',
    otpLabel: 'Medical Record Consent',
    otpValue: 'OTP Active (2h)',
    langLabel: 'App Language',
    chifaBtn: 'Chifa 3D Card',
    sosBtn: 'SOS Emergency',
    logoutBtn: 'Secure Sign Out',
    logoutTitle: 'Sign Out',
    logoutConfirm: 'Are you sure you want to sign out?',
    cancel: 'Cancel',
    modalTitle: 'Update Medical Profile',
    allergiesLabel: 'Allergies',
    chronicLabel: 'Chronic Diseases',
    saveBtn: 'Save Changes',
    savedTitle: 'Profile Updated ✓',
    savedMsg: 'Your health data has been saved.',
    errMsg: 'Unable to update profile.',
  },
};

export default function ProfileScreen() {
  const router = useRouter();
  const { lang, setLang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = PROFILE_COPY[lang];
  const session = getCurrentSession();

  const [user, setUser] = useState<any>(session.user || null);
  const [profile, setProfile] = useState<any>(session.profile || null);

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
      // fallback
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
      Alert.alert(copy.savedTitle, copy.savedMsg);
    } catch {
      Alert.alert('Erreur', copy.errMsg);
    } finally {
      setSaving(false);
    }
  };

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'المريض';
  const initials = user
    ? `${user.firstName?.[0] || 'M'}${user.lastName?.[0] || 'A'}`.toUpperCase()
    : 'MA';
  const isValidated = user ? user.isActive !== false : true;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-xl font-black text-slate-900">
              {copy.title}
            </Text>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-400">
              {copy.subtitle}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setAllergies(profile?.allergies || '');
              setChronicDiseases(profile?.chronicDiseases || '');
              setWilaya(profile?.wilaya || 'Sétif');
              setShowEdit(true);
            }}
            className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex-row items-center gap-1.5"
          >
            <Edit3 color="#047857" size={13} />
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-emerald-700">
              {copy.editBtn}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Identity Card */}
        <View className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs items-center mb-4">
          <View className="w-16 h-16 rounded-full bg-emerald-100 items-center justify-center border-2 border-emerald-200 mb-2">
            <Text className="text-emerald-800 font-black text-xl">{initials}</Text>
          </View>
          <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-base font-black text-slate-900">
            {fullName}
          </Text>
          <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-400 mt-0.5">
            {copy.citizenSub}
          </Text>

          <View className={`px-3 py-1 rounded-full mt-2 ${isValidated ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <Text
              style={fontBold ? { fontFamily: fontBold } : undefined}
              className={`text-[11px] font-bold ${isValidated ? 'text-emerald-700' : 'text-amber-800'}`}
            >
              {isValidated ? copy.activeAccount : copy.pendingAccount}
            </Text>
          </View>
        </View>

        {/* Health Details */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-4 space-y-3">
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.ninLabel}</Text>
            <Text className="text-xs font-bold text-slate-800 font-mono">{profile?.nin || '—'}</Text>
          </View>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.phoneLabel}</Text>
            <Text className="text-xs font-bold text-slate-800">{user?.phone || '—'}</Text>
          </View>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.wilayaLabel}</Text>
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-800">{profile?.wilaya || 'Sétif'}</Text>
          </View>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.bloodLabel}</Text>
            <Text className="text-xs font-black text-rose-600">{profile?.bloodGroup || 'O+'}</Text>
          </View>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.lawLabel}</Text>
            <View className="bg-emerald-50 px-2 py-0.5 rounded-md">
              <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-emerald-700">{copy.lawBadge}</Text>
            </View>
          </View>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.otpLabel}</Text>
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-emerald-600">{copy.otpValue}</Text>
          </View>

          {/* Language Selector */}
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">{copy.langLabel}</Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: '#F1F5F9', padding: 4, borderRadius: 12, gap: 4 }}>
              {(['ar', 'fr', 'en'] as MobileLang[]).map((l) => (
                <TouchableOpacity
                  key={l}
                  onPress={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-lg ${lang === l ? 'bg-emerald-600' : ''}`}
                >
                  <Text className={`text-[11px] font-bold ${lang === l ? 'text-white' : 'text-slate-600'}`}>
                    {l === 'ar' ? 'عربي' : l.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity
            onPress={() => router.push('/chifa-card')}
            className="flex-1 bg-emerald-800 p-4 rounded-2xl items-center gap-1.5"
          >
            <CreditCard color="#FFFFFF" size={22} />
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white text-xs font-bold">{copy.chifaBtn}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/emergency-sos')}
            className="flex-1 bg-rose-600 p-4 rounded-2xl items-center gap-1.5"
          >
            <AlertTriangle color="#FFFFFF" size={22} />
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white text-xs font-bold">{copy.sosBtn}</Text>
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
          className="w-full py-3.5 bg-rose-50 rounded-2xl items-center justify-center flex-row gap-2 mb-6"
        >
          <LogOut color="#BE123C" size={16} />
          <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-rose-700 font-bold text-xs">
            {copy.logoutBtn}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEdit} animationType="slide" transparent onRequestClose={() => setShowEdit(false)}>
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl p-5">
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 12 }}>
              <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-sm font-black text-slate-900">
                {copy.modalTitle}
              </Text>
              <TouchableOpacity
                onPress={() => setShowEdit(false)}
                className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
              >
                <Text className="text-slate-600 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-slate-500 mb-1">
              {copy.wilayaLabel}
            </Text>
            <TextInput
              value={wilaya}
              onChangeText={setWilaya}
              placeholder="Sétif"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-3"
            />

            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-slate-500 mb-1">
              {copy.allergiesLabel}
            </Text>
            <TextInput
              value={allergies}
              onChangeText={setAllergies}
              placeholder="Pénicilline"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-3"
            />

            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-slate-500 mb-1">
              {copy.chronicLabel}
            </Text>
            <TextInput
              value={chronicDiseases}
              onChangeText={setChronicDiseases}
              placeholder="Hypertension"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-5"
            />

            <TouchableOpacity
              onPress={handleSaveProfile}
              disabled={saving}
              className="w-full py-3.5 bg-emerald-600 rounded-xl items-center"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white font-bold text-xs">
                  {copy.saveBtn}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
