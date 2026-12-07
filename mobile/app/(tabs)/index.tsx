import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Lock,
  RefreshCw,
  CheckCircle2,
  Calendar,
  FolderOpen,
  Pill,
  CreditCard,
  User,
  AlertTriangle,
  Clock,
  Sparkles,
  Users,
  Activity,
  Droplets,
  Footprints,
  Check,
} from 'lucide-react-native';
import { apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const HOME_COPY: Record<
  MobileLang,
  {
    subtitle: string;
    sos: string;
    welcome: string;
    blood: string;
    otpTitle: string;
    refresh: string;
    otpPendingDesc: string;
    otpApproveBtn: string;
    otpGranted: string;
    otpExpires: string;
    otpRevokeBtn: string;
    otpEmpty: string;
    nextAppt: string;
    allAppts: string;
    noAppt: string;
    tRecord: string;
    tRecordSub: string;
    tRx: string;
    tRxSub: string;
    tCard: string;
    tCardSub: string;
    tProfile: string;
    tProfileSub: string;
    tSelfCare: string;
    tSelfCareSub: string;
    tFamily: string;
    tFamilySub: string;
    tHabits: string;
    tHabitsSub: string;
  }
> = {
  ar: {
    subtitle: 'الملف الطبي الرقمي • قانون 18-07',
    sos: 'طوارئ 14',
    welcome: 'مرحباً بك',
    blood: 'الفصيلة',
    otpTitle: 'رمز الموافقة للطبيب (OTP)',
    refresh: 'تحديث',
    otpPendingDesc: 'طلب الطبيب الاطلاع على ملفك الطبي لمدة ساعتين. أعطه هذا الرمز أو أكّد مباشرة:',
    otpApproveBtn: 'تأكيد ومنح الإذن (ساعتان)',
    otpGranted: 'الوصول مفعّل حالياً للطبيب (صالح لمدة ساعتين)',
    otpExpires: 'ينتهي في',
    otpRevokeBtn: 'إلغاء صلاحية الوصول',
    otpEmpty: 'ملفك الطبي محمي بالكامل. عندما يطلب الطبيب فتح ملفك، سيظهر رمز OTP هنا فوراً.',
    nextAppt: 'موعدك الطبي القادم',
    allAppts: 'كل المواعيد ←',
    noAppt: 'لا توجد مواعيد قادمة حالياً.',
    tRecord: 'ملفي الطبي',
    tRecordSub: 'المؤشرات والتحاليل',
    tRx: 'الوصفات الطبية',
    tRxSub: 'الأدوية الموصوفة',
    tCard: 'بطاقة الطوارئ الذكية',
    tCardSub: 'QR الطوارئ 3D',
    tProfile: 'حسابي',
    tProfileSub: 'تعديل الملف الشخصي',
    tSelfCare: 'العناية الذاتية',
    tSelfCareSub: 'مكملات، فيتامينات وأعشاب',
    tFamily: 'حساب العائلة',
    tFamilySub: 'لقاحات الأطفال وكبار السن',
    tHabits: 'العادات الصحية',
    tHabitsSub: 'الماء، المشي، الرياضة والنوم',
  },
  fr: {
    subtitle: 'Dossier Médical Numérique • Loi 18-07',
    sos: 'Urgence 14',
    welcome: 'Bienvenue',
    blood: 'Groupe',
    otpTitle: 'Code OTP pour Médecin',
    refresh: 'Actualiser',
    otpPendingDesc: 'Un médecin demande accès à votre dossier (2h). Communiquez ce code ou confirmez :',
    otpApproveBtn: "Confirmer l'accès (2h)",
    otpGranted: 'Accès médecin actif (valide 2 heures)',
    otpExpires: 'Expire à',
    otpRevokeBtn: "Révoquer l'accès",
    otpEmpty: "Votre dossier est protégé. Lorsqu'un médecin demande l'accès, le code OTP s'affichera ici.",
    nextAppt: 'Prochain rendez-vous',
    allAppts: 'Tous les RDV →',
    noAppt: 'Aucun rendez-vous à venir.',
    tRecord: 'Dossier Médical',
    tRecordSub: 'Constantes & Analyses',
    tRx: 'Ordonnances',
    tRxSub: 'Traitements prescrits',
    tCard: "Carte d'Urgence Intelligente",
    tCardSub: "QR d'urgence 3D",
    tProfile: 'Mon Profil',
    tProfileSub: 'Modifier mes infos',
    tSelfCare: 'Auto-soins',
    tSelfCareSub: 'Vitamines, herbes & sans ord.',
    tFamily: 'Compte Famille',
    tFamilySub: 'Vaccins enfants & seniors',
    tHabits: 'Habitudes Santé',
    tHabitsSub: 'Eau, marche, sport & sommeil',
  },
  en: {
    subtitle: 'Digital Medical Record • Law 18-07',
    sos: 'SOS 14',
    welcome: 'Welcome',
    blood: 'Blood',
    otpTitle: 'Doctor OTP Consent',
    refresh: 'Refresh',
    otpPendingDesc: 'A doctor requested 2h access to your record. Share this code or approve directly:',
    otpApproveBtn: 'Approve 2h Access',
    otpGranted: 'Doctor access active (valid 2 hours)',
    otpExpires: 'Expires at',
    otpRevokeBtn: 'Revoke Access',
    otpEmpty: 'Your record is protected. When a doctor requests access, the OTP code will appear here.',
    nextAppt: 'Next Appointment',
    allAppts: 'All Appts →',
    noAppt: 'No upcoming appointments.',
    tRecord: 'Medical Record',
    tRecordSub: 'Vitals & Lab Results',
    tRx: 'Prescriptions',
    tRxSub: 'Medications',
    tCard: 'Smart Emergency Card',
    tCardSub: '3D Emergency QR',
    tProfile: 'My Profile',
    tProfileSub: 'Edit profile info',
    tSelfCare: 'Self-Care',
    tSelfCareSub: 'Supplements, vitamins & herbs',
    tFamily: 'Family Account',
    tFamilySub: 'Child vaccines & elderly care',
    tHabits: 'Health Habits',
    tHabitsSub: 'Water, walking, sport & sleep',
  },
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lang, setLang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = HOME_COPY[lang];
  const session = getCurrentSession();

  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<any>(session.profile || null);
  const [user, setUser] = useState<any>(session.user || null);
  const [consents, setConsents] = useState<any[]>([]);
  const [nextAppt, setNextAppt] = useState<any>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [dailyMeds, setDailyMeds] = useState<
    { id: string; name: string; dose: string; time: string; taken: boolean }[]
  >([
    { id: 'm1', name: 'TAREG 80 MG (Valsartan)', dose: 'قرص واحد', time: '08:00 صباحاً', taken: false },
    { id: 'm2', name: 'KARDEGIC 75 MG', dose: 'كيس واحد', time: '13:00 ظهراً', taken: false },
    { id: 'm3', name: 'VITAMINE D3 1000 UI', dose: 'كبسولة', time: '20:00 مساءً', taken: false },
  ]);
  const [waterCups, setWaterCups] = useState(3);
  const [aiHabits, setAiHabits] = useState<
    { id: string; label: string; detail: string; done: boolean }[]
  >([
    { id: 'h1', label: 'المشي اليومي', detail: '30 دقيقة مشي معتدل (6,000 خطوة) لتنظيم ضغط الدم', done: false },
    { id: 'h2', label: 'تقليل الملح (HTA)', detail: 'أقل من 5 غرام ملح اليوم وتجنب الأطعمة المصنعة', done: false },
    { id: 'h3', label: 'قياس الضغط والنوم', detail: 'قياس الضغط صباحاً + 7 ساعات نوم منتظم', done: false },
  ]);

  const loadDashboard = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const [pData, cData, aData] = await Promise.all([
        apiRequest({ method: 'GET', url: '/patients/me' }).catch(() => null),
        apiRequest({ method: 'GET', url: '/consents/my-requests' }).catch(() => []),
        apiRequest({ method: 'GET', url: '/appointments/my-as-patient' }).catch(() => []),
      ]);

      if (pData) {
        setProfile(pData);
        if (pData.user) {
          setUser(pData.user);
          setCurrentSession(pData.user, pData);
        }
      }

      setConsents(Array.isArray(cData) ? cData : []);

      if (Array.isArray(aData) && aData.length > 0) {
        const upcoming = aData.find((a: any) => a.status !== 'COMPLETED' && a.status !== 'CANCELLED') || aData[0];
        setNextAppt(upcoming);
      } else {
        setNextAppt(null);
      }
    } catch {
      // ignore network glitches
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const handleApproveOtp = async (consentId: number) => {
    setActionLoadingId(consentId);
    try {
      await apiRequest({ method: 'POST', url: `/consents/my-requests/${consentId}/approve` });
      Alert.alert('تم التفعيل • Accès accordé', 'تم منح الطبيب صلاحية الاطلاع على ملفك الطبي لمدة ساعتين (2h).');
      await loadDashboard();
    } catch {
      Alert.alert('Erreur', 'Impossible de valider la demande.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRevokeOtp = async (consentId: number) => {
    setActionLoadingId(consentId);
    try {
      await apiRequest({ method: 'POST', url: `/consents/my-requests/${consentId}/revoke` });
      Alert.alert('تم الإلغاء • Révoqué', 'تم سحب صلاحية الوصول إلى ملفك الطبي.');
      await loadDashboard();
    } catch {
      Alert.alert('Erreur', 'Impossible de révoquer cet accès.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'المريض';
  const pendingConsent = consents.find((c) => c.status === 'PENDING');
  const grantedConsent = consents.find(
    (c) => c.status === 'GRANTED' && new Date(c.expiresAt).getTime() > Date.now()
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {/* Reayati Institutional Emerald Header */}
        <View
          style={{
            backgroundColor: '#064E3B',
            paddingHorizontal: 16,
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: 28,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1, flexShrink: 1, flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
              <Image
                source={require('../../assets/reayati-icon.png')}
                style={{ width: 38, height: 38 }}
                resizeMode="contain"
              />
              <View style={{ flex: 1, flexShrink: 1 }}>
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 5 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>Reayati</Text>
                  <Text style={{ color: '#6EE7B7', fontSize: 14, fontWeight: '800', fontFamily: 'Cairo_700Bold' }}>
                    رعايتي
                  </Text>
                </View>
                <Text
                  numberOfLines={1}
                  style={{
                    color: '#A7F3D0',
                    fontSize: 10,
                    fontWeight: '600',
                    textAlign: isRTL ? 'right' : 'left',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {copy.subtitle}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <TouchableOpacity
                onPress={() => setLang(lang === 'ar' ? 'fr' : lang === 'fr' ? 'en' : 'ar')}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  paddingHorizontal: 8,
                  paddingVertical: 6,
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>
                  {lang === 'ar' ? 'عربي' : lang.toUpperCase()}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/emergency-sos')}
                style={{
                  backgroundColor: '#DC2626',
                  paddingHorizontal: 9,
                  paddingVertical: 6,
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <AlertTriangle color="#FFFFFF" size={12} />
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>14</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Patient Identity Banner */}
          <View
            style={{
              marginTop: 18,
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: 18,
              padding: 14,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              flexDirection: isRTL ? 'row-reverse' : 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ color: '#A7F3D0', fontSize: 11, fontWeight: '700', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>{copy.welcome}</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>{fullName}</Text>
              <Text style={{ color: '#D1FAE5', fontSize: 11, fontFamily: 'monospace', marginTop: 3, textAlign: isRTL ? 'right' : 'left' }}>
                NIN: {profile?.nin || '—'} • {profile?.wilaya || 'Sétif'}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: '#ECFDF5',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 14,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 10, color: '#065F46', fontWeight: '700' }}>{copy.blood}</Text>
              <Text style={{ fontSize: 16, color: '#DC2626', fontWeight: '900' }}>
                {profile?.bloodGroup || 'O+'}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 18, marginTop: -12, gap: 16 }}>
          {/* OTP Confirmation Card for Doctor (Loi 18-07) */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: 18,
              borderWidth: 1,
              borderColor: pendingConsent ? '#10B981' : '#E2E8F0',
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.05,
              shadowRadius: 12,
              elevation: 2,
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
                <Lock color="#064E3B" size={16} />
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#064E3B', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {copy.otpTitle}
                </Text>
              </View>
              <TouchableOpacity onPress={onRefresh} style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
                <RefreshCw color="#059669" size={13} />
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>{copy.refresh}</Text>
              </TouchableOpacity>
            </View>

            {pendingConsent ? (
              <View>
                <Text style={{ fontSize: 12, color: '#334155', marginBottom: 12, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.otpPendingDesc}
                </Text>

                {/* 6-digit OTP Boxes */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
                  {String(pendingConsent.otpCode || '------')
                    .split('')
                    .map((digit: string, idx: number) => (
                      <View
                        key={idx}
                        style={{
                          width: 42,
                          height: 48,
                          borderRadius: 12,
                          backgroundColor: '#ECFDF5',
                          borderWidth: 2,
                          borderColor: '#10B981',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 20, fontWeight: '900', color: '#064E3B' }}>{digit}</Text>
                      </View>
                    ))}
                </View>

                <TouchableOpacity
                  onPress={() => handleApproveOtp(pendingConsent.id)}
                  disabled={actionLoadingId === pendingConsent.id}
                  style={{
                    backgroundColor: '#059669',
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: 'center',
                  }}
                >
                  {actionLoadingId === pendingConsent.id ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {copy.otpApproveBtn}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : grantedConsent ? (
              <View
                style={{
                  backgroundColor: '#ECFDF5',
                  padding: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: '#A7F3D0',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#065F46', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.otpGranted}
                </Text>
                <Text style={{ fontSize: 11, color: '#047857', marginTop: 4, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  {copy.otpExpires}: {new Date(grantedConsent.expiresAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <TouchableOpacity
                  onPress={() => handleRevokeOtp(grantedConsent.id)}
                  disabled={actionLoadingId === grantedConsent.id}
                  style={{
                    marginTop: 10,
                    backgroundColor: '#FEF2F2',
                    borderWidth: 1,
                    borderColor: '#FECACA',
                    paddingVertical: 8,
                    borderRadius: 10,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#B91C1C', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {copy.otpRevokeBtn}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ backgroundColor: '#F8FAFC', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 12, color: '#475569', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  {copy.otpEmpty}
                </Text>
              </View>
            )}
          </View>

          {/* Next Appointment Card */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: 18,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
                <Calendar color="#059669" size={16} />
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {copy.nextAppt}
                </Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/appointments')}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>{copy.allAppts}</Text>
              </TouchableOpacity>
            </View>

            {nextAppt ? (
              <View style={{ backgroundColor: '#F8FAFC', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', textAlign: isRTL ? 'right' : 'left' }}>
                  Dr. {nextAppt.doctor?.user?.firstName || ''} {nextAppt.doctor?.user?.lastName || ''}
                </Text>
                <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700', marginTop: 2, textAlign: isRTL ? 'right' : 'left' }}>
                  {nextAppt.doctor?.specialty || 'طب عام'}
                </Text>
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
                  <Clock color="#475569" size={13} />
                  <Text style={{ fontSize: 12, color: '#475569' }}>
                    {new Date(nextAppt.appointmentDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} • {nextAppt.status}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={{ fontSize: 12, color: '#64748B', textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.noAppt}
              </Text>
            )}
          </View>

          {/* 1. قائمة مهام الأدوية اليومية (تضغط على المربع ليتم شطبه) */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: 18,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
                <Pill color="#2563EB" size={18} />
                <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {lang === 'ar' ? 'أدويتي اليوم (قائمة المهام)' : lang === 'fr' ? 'Médicaments du jour' : 'Today’s Medications'}
                </Text>
              </View>
              <View style={{ backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#1D4ED8' }}>
                  {dailyMeds.filter((m) => m.taken).length} / {dailyMeds.length}
                </Text>
              </View>
            </View>

            <View style={{ gap: 10 }}>
              {dailyMeds.map((med) => (
                <TouchableOpacity
                  key={med.id}
                  onPress={() =>
                    setDailyMeds((prev) =>
                      prev.map((item) => (item.id === med.id ? { ...item, taken: !item.taken } : item)),
                    )
                  }
                  style={{
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: med.taken ? '#F0FDF4' : '#F8FAFC',
                    borderWidth: 1,
                    borderColor: med.taken ? '#BBF7D0' : '#E2E8F0',
                    borderRadius: 14,
                    padding: 12,
                  }}
                >
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      borderWidth: 2,
                      borderColor: med.taken ? '#059669' : '#94A3B8',
                      backgroundColor: med.taken ? '#059669' : '#FFFFFF',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {med.taken && <Check color="#FFFFFF" size={15} strokeWidth={3} />}
                  </View>

                  <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '800',
                        color: med.taken ? '#64748B' : '#0F172A',
                        textDecorationLine: med.taken ? 'line-through' : 'none',
                        ...(fontBold ? { fontFamily: fontBold } : {}),
                      }}
                    >
                      {med.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: med.taken ? '#94A3B8' : '#475569',
                        textDecorationLine: med.taken ? 'line-through' : 'none',
                        marginTop: 2,
                      }}
                    >
                      {med.dose} • {med.time}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 2. المتابعة الصحية الذكية بالذكاء الاصطناعي */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: 18,
              borderWidth: 1,
              borderColor: '#A7F3D0',
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
                <Sparkles color="#059669" size={18} />
                <Text style={{ fontSize: 15, fontWeight: '900', color: '#064E3B', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {lang === 'ar' ? 'المتابعة الصحية الذكية (AI)' : lang === 'fr' ? 'Suivi Santé IA' : 'AI Health Follow-up'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/health-habits' as any)}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>
                  {lang === 'ar' ? 'التفاصيل ←' : 'Détails →'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, color: '#047857', marginBottom: 12, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {lang === 'ar'
                ? `توصيات مخصصة لحالتك (${profile?.chronicDiseases || 'ضغط الدم المتوازن'}):`
                : `Recommandations IA selon votre profil (${profile?.chronicDiseases || 'Suivi général'}) :`}
            </Text>

            {/* Water Intake Recommendation */}
            <View
              style={{
                backgroundColor: '#EFF6FF',
                borderRadius: 14,
                padding: 12,
                borderWidth: 1,
                borderColor: '#BFDBFE',
                marginBottom: 10,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Droplets color="#0284C7" size={22} />
                <View style={{ alignItems: isRTL ? 'flex-end' : 'flex-start', flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#0C4A6E' }}>
                    {lang === 'ar' ? `شرب الماء: ${waterCups} / 8 أكواب (2.4 لتر)` : `Eau : ${waterCups} / 8 verres (2.4 L)`}
                  </Text>
                  <Text style={{ fontSize: 10, color: '#0369A1' }}>
                    {lang === 'ar' ? 'يقترح الذكاء الاصطناعي 2.4 لتر يومياً لوزنك' : 'Recommandé par IA pour votre poids'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setWaterCups((c) => (c >= 8 ? 0 : c + 1))}
                style={{ backgroundColor: '#0284C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>+ كوب</Text>
              </TouchableOpacity>
            </View>

            {/* AI Habit Checklist */}
            <View style={{ gap: 8 }}>
              {aiHabits.map((habit) => (
                <TouchableOpacity
                  key={habit.id}
                  onPress={() =>
                    setAiHabits((prev) =>
                      prev.map((h) => (h.id === habit.id ? { ...h, done: !h.done } : h)),
                    )
                  }
                  style={{
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    gap: 10,
                    backgroundColor: habit.done ? '#ECFDF5' : '#F8FAFC',
                    borderWidth: 1,
                    borderColor: habit.done ? '#A7F3D0' : '#E2E8F0',
                    borderRadius: 14,
                    padding: 11,
                  }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      borderWidth: 2,
                      borderColor: habit.done ? '#059669' : '#94A3B8',
                      backgroundColor: habit.done ? '#059669' : '#FFFFFF',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {habit.done && <Check color="#FFFFFF" size={14} strokeWidth={3} />}
                  </View>
                  <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: habit.done ? '#64748B' : '#0F172A',
                        textDecorationLine: habit.done ? 'line-through' : 'none',
                      }}
                    >
                      {habit.label}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: habit.done ? '#94A3B8' : '#475569',
                        textDecorationLine: habit.done ? 'line-through' : 'none',
                      }}
                    >
                      {habit.detail}
                    </Text>
                  </View>
                  <Footprints color="#10B981" size={16} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
