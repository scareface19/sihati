import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Pressable,
  Image,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Heart,
  ShieldAlert,
  RefreshCw,
  X,
  Phone,
  QrCode,
  Pill,
  Activity,
} from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../services/api';
import { useMobileLanguage } from '../services/i18n';

const DEFAULT_AVATAR = require('../assets/patient-avatar.jpg');

export default function SmartEmergencyCardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const session = getCurrentSession();
  const [profile, setProfile] = useState<any>(session.profile || null);

  useEffect(() => {
    if (getAuthToken()) {
      apiRequest({ method: 'GET', url: '/patients/me' })
        .then((p) => {
          if (p) {
            setProfile(p);
            if (p.user) setCurrentSession(p.user, p);
          }
        })
        .catch(() => {});
    }
  }, []);

  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const fullNameAr = session.user
    ? `${session.user.firstName || ''} ${session.user.lastName || ''}`.trim()
    : 'محمد أمين بن علي';
  const fullNameFr = session.user?.email?.includes('patient') ? 'BENALI Mohamed Amine' : fullNameAr;
  const bloodGroup = profile?.bloodGroup || 'O+';
  const wilaya = profile?.wilaya || 'سطيف (Sétif)';
  const commune = profile?.commune || 'سطيف المركز';
  const nin = profile?.nin || '1996051400784512';
  const dob = profile?.dateOfBirth || '1996-05-14';
  const allergies = profile?.allergies || 'حساسية بنسلين (Pénicilline)';
  const chronic = profile?.chronicDiseases || 'ارتفاع ضغط الدم (HTA)';
  const photoUrl = profile?.photoUrl
    ? profile.photoUrl.startsWith('http')
      ? profile.photoUrl
      : `${API_URL}${profile.photoUrl}`
    : null;

  const toggleFlip = () => {
    const toValue = isFlipped ? 0 : 1;
    setIsFlipped(!isFlipped);
    Animated.timing(flipAnim, {
      toValue,
      duration: 600,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });
  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.49, 0.5, 1],
    outputRange: [1, 1, 0, 0],
  });
  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 0.51, 1],
    outputRange: [0, 0, 1, 1],
  });

  const cardW = Math.min(370, winW - 32);
  const cardH = Math.round(cardW * 1.58);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#EEF2F7',
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      {/* Top Bar */}
      <View
        style={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 18,
          paddingVertical: 12,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X color="#0F172A" size={20} />
        </TouchableOpacity>

        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            {lang === 'ar' ? 'بطاقة الطوارئ' : lang === 'fr' ? "Carte d'Urgence" : 'Emergency Card'}
          </Text>
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '700' }}>
            PROGRES Health ID • رعايتي
          </Text>
        </View>

        <TouchableOpacity
          onPress={toggleFlip}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            backgroundColor: '#0F4C81',
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 12,
          }}
        >
          <RefreshCw color="#FFFFFF" size={14} />
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>
            {isFlipped ? (lang === 'ar' ? 'الوجه' : 'Recto') : (lang === 'ar' ? 'الخلف' : 'Verso')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 10,
          paddingHorizontal: 16,
        }}
      >
        {/* PROGRES-STYLE VERTICAL PORTRAIT CARD */}
        <Pressable onPress={toggleFlip} style={{ width: cardW, height: cardH }}>
          <View style={{ flex: 1, position: 'relative' }}>
            {/* ================= RECTO (PROGRES STUDENT CARD STYLE) ================= */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 22,
                backgroundColor: '#FFFFFF',
                borderWidth: 1.5,
                borderColor: '#CBD5E1',
                overflow: 'hidden',
                backfaceVisibility: 'hidden',
                opacity: frontOpacity,
                transform: [{ perspective: 1200 }, { rotateY: frontRotateY }],
                shadowColor: '#0F172A',
                shadowOpacity: 0.14,
                shadowRadius: 16,
                elevation: 8,
              }}
            >
              {/* Progres Header Banner */}
              <View
                style={{
                  backgroundColor: '#0F4C81',
                  paddingTop: 14,
                  paddingBottom: 12,
                  paddingHorizontal: 16,
                  alignItems: 'center',
                  borderBottomWidth: 4,
                  borderBottomColor: '#10B981',
                }}
              >
                <Text style={{ fontSize: 10, color: '#E2E8F0', fontWeight: '700', textAlign: 'center' }}>
                  الجمهورية الجزائرية الديمقراطية الشعبية
                </Text>
                <Text style={{ fontSize: 11, color: '#FFFFFF', fontWeight: '800', marginTop: 2, textAlign: 'center' }}>
                  وزارة الصحة • المنصة الوطنية رعايتي (SIHATI)
                </Text>
                <View
                  style={{
                    marginTop: 7,
                    backgroundColor: '#DC2626',
                    paddingHorizontal: 16,
                    paddingVertical: 4,
                    borderRadius: 99,
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#FFFFFF', fontWeight: '900', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    بطاقة الطوارئ الصحية • CARTE D&apos;URGENCE
                  </Text>
                </View>
              </View>

              {/* Card Body */}
              <View style={{ flex: 1, paddingHorizontal: 18, paddingVertical: 14, justifyContent: 'space-between' }}>
                {/* Photo + Blood Group Row */}
                <View style={{ alignItems: 'center' }}>
                  <View style={{ position: 'relative' }}>
                    <Image
                      source={photoUrl ? { uri: photoUrl } : DEFAULT_AVATAR}
                      style={{
                        width: 98,
                        height: 112,
                        borderRadius: 14,
                        borderWidth: 2.5,
                        borderColor: '#0F4C81',
                        backgroundColor: '#F1F5F9',
                      }}
                    />
                    <View
                      style={{
                        position: 'absolute',
                        bottom: -8,
                        right: -12,
                        backgroundColor: '#DC2626',
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 10,
                        borderWidth: 2,
                        borderColor: '#FFFFFF',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      <Heart color="#FFFFFF" size={11} fill="#FFFFFF" />
                      <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900' }}>{bloodGroup}</Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '900',
                      color: '#0F172A',
                      marginTop: 14,
                      textAlign: 'center',
                      ...(fontBlack ? { fontFamily: fontBlack } : {}),
                    }}
                  >
                    {fullNameAr}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569', textAlign: 'center' }}>
                    {fullNameFr}
                  </Text>
                </View>

                {/* Structured Progres-Style Info Table */}
                <View
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderRadius: 14,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                    gap: 6,
                  }}
                >
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>تاريخ الميلاد:</Text>
                    <Text style={{ fontSize: 11, color: '#0F172A', fontWeight: '800' }}>{dob}</Text>
                  </View>
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>الولاية / البلدية:</Text>
                    <Text style={{ fontSize: 11, color: '#0F172A', fontWeight: '800' }}>{wilaya} - {commune}</Text>
                  </View>
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>الحساسية الحرجة:</Text>
                    <Text style={{ fontSize: 11, color: '#B91C1C', fontWeight: '800', maxWidth: '62%' }} numberOfLines={1}>
                      {allergies}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>رقم التعريف (NIN):</Text>
                    <Text style={{ fontSize: 11, color: '#0F4C81', fontWeight: '800' }}>{nin}</Text>
                  </View>
                </View>

                {/* Footer QR + SOS 14 */}
                <View
                  style={{
                    flexDirection: 'row-reverse',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTopWidth: 1,
                    borderTopColor: '#E2E8F0',
                    paddingTop: 10,
                  }}
                >
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
                    <View
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 10,
                        backgroundColor: '#FFFFFF',
                        borderWidth: 1.5,
                        borderColor: '#0F4C81',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <QrCode color="#0F172A" size={40} />
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: '#0F4C81' }}>
                        امسح الرمز للطوارئ
                      </Text>
                      <Text style={{ fontSize: 9, color: '#64748B' }}>ID: DZ-EMG-2026-{(profile?.id || 1).toString().padStart(4, '0')}</Text>
                      <Text style={{ fontSize: 9, color: '#059669', fontWeight: '700' }}>اضغط لقلب البطاقة ↻</Text>
                    </View>
                  </View>

                  <View
                    style={{
                      backgroundColor: '#FEF2F2',
                      borderWidth: 1,
                      borderColor: '#FECACA',
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 9, color: '#DC2626', fontWeight: '800' }}>الحماية المدنية</Text>
                    <Text style={{ fontSize: 16, color: '#B91C1C', fontWeight: '900' }}>14</Text>
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* ================= VERSO (BACK OF PROGRES EMERGENCY CARD) ================= */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 22,
                backgroundColor: '#0F172A',
                borderWidth: 1.5,
                borderColor: '#334155',
                padding: 18,
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                opacity: backOpacity,
                transform: [{ perspective: 1200 }, { rotateY: backRotateY }],
                shadowColor: '#0F172A',
                shadowOpacity: 0.2,
                shadowRadius: 16,
                elevation: 8,
              }}
            >
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#334155', paddingBottom: 10 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
                  <ShieldAlert color="#EF4444" size={18} />
                  <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>البيانات السريرية للطوارئ</Text>
                </View>
                <Text style={{ color: '#94A3B8', fontSize: 10 }}>VERSO</Text>
              </View>

              <View style={{ gap: 10 }}>
                <View style={{ backgroundColor: 'rgba(239, 68, 68, 0.14)', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)' }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <AlertTriangle color="#FCA5A5" size={14} />
                    <Text style={{ color: '#FCA5A5', fontSize: 11, fontWeight: '800' }}>الحساسية الخطيرة (Allergies)</Text>
                  </View>
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', textAlign: 'right' }}>{allergies}</Text>
                </View>

                <View style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)' }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Activity color="#6EE7B7" size={14} />
                    <Text style={{ color: '#6EE7B7', fontSize: 11, fontWeight: '800' }}>الأمراض المزمنة (Maladies Chroniques)</Text>
                  </View>
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', textAlign: 'right' }}>{chronic}</Text>
                </View>

                <View style={{ backgroundColor: 'rgba(59, 130, 246, 0.14)', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)' }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Pill color="#93C5FD" size={14} />
                    <Text style={{ color: '#93C5FD', fontSize: 11, fontWeight: '800' }}>الأدوية الحالية</Text>
                  </View>
                  <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600', textAlign: 'right' }}>
                    TAREG 80mg (صباحاً) • KARDEGIC 75mg (ظهراً)
                  </Text>
                </View>

                <View style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#334155' }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Phone color="#FDE047" size={14} />
                    <Text style={{ color: '#FDE047', fontSize: 11, fontWeight: '800' }}>جهات الاتصال الطارئة</Text>
                  </View>
                  <Text style={{ color: '#E2E8F0', fontSize: 11, textAlign: 'right' }}>الأم (فاطمة): 0661 12 34 56</Text>
                  <Text style={{ color: '#E2E8F0', fontSize: 11, textAlign: 'right', marginTop: 2 }}>الأخ (أحمد): 0550 98 76 54</Text>
                </View>
              </View>

              <Text style={{ fontSize: 10, color: '#94A3B8', textAlign: 'center' }}>
                قانون 18-07 لحماية المعطيات الشخصية • اضغط للعودة للوجه ↻
              </Text>
            </Animated.View>
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}
