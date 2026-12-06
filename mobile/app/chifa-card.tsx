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
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Radio, AlertTriangle, Heart, ShieldAlert, RefreshCw, X } from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../services/api';
import { useMobileLanguage } from '../services/i18n';

const DEFAULT_AVATAR = require('../assets/patient-avatar.jpg');

export default function SmartEmergencyCardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const { fontRegular, fontBold, fontBlack } = useMobileLanguage();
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
  const bloodGroup = profile?.bloodGroup || 'O+';
  const wilaya = profile?.wilaya || 'سطيف (Sétif)';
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
      duration: 650,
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

  // Card is laid out horizontally (cardW x cardH) and rotated 90deg to fill the full vertical screen
  const availH = Math.max(460, winH - insets.top - insets.bottom - 24);
  const availW = Math.max(280, winW - 24);
  const cardW = availH;
  const cardH = Math.min(availW, Math.round(availH * 0.64));

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#0F172A',
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Minimal floating close button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          top: Math.max(insets.top, 14) + 12,
          left: 16,
          zIndex: 50,
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.28)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X color="#FFFFFF" size={18} />
      </TouchableOpacity>

      {/* Rotated 90deg Container so the Horizontal Card fills the screen vertically */}
      <View
        style={{
          width: cardW,
          height: cardH,
          transform: [{ rotate: '90deg' }],
        }}
      >
        <Pressable onPress={toggleFlip} style={{ flex: 1 }}>
          <View style={{ flex: 1, position: 'relative' }}>
            {/* ================= RECTO (HORIZONTAL LAYOUT, ROTATED 90°) ================= */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 26,
                backgroundColor: '#064E3B',
                borderWidth: 2,
                borderColor: 'rgba(52, 211, 153, 0.5)',
                paddingHorizontal: 22,
                paddingVertical: 16,
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
                opacity: frontOpacity,
                transform: [{ perspective: 1200 }, { rotateY: frontRotateY }],
              }}
            >
              {/* Row 1: Official Header */}
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)', paddingBottom: 8 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 19 }}>🇩🇿</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 12, color: '#D1FAE5', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      الجمهورية الجزائرية الديمقراطية الشعبية
                    </Text>
                    <Text style={{ fontSize: 10, color: '#6EE7B7', fontWeight: '900', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                      وزارة الصحة • بطاقة الطوارئ الذكية (REAYATI SOS)
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-start' }}>
                  <View style={{ backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                    <Text style={{ fontSize: 9, color: '#A7F3D0', fontFamily: 'monospace', fontWeight: '700' }}>NFC • RFID</Text>
                  </View>
                  <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.78)', fontWeight: '700', marginTop: 2 }}>SMART EMERGENCY CARD</Text>
                </View>
              </View>

              {/* Row 2: EMV Chip + Contactless + Blood Group */}
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
                  <View
                    style={{
                      width: 48,
                      height: 34,
                      borderRadius: 8,
                      backgroundColor: '#EAB308',
                      borderWidth: 1,
                      borderColor: '#FEF08A',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: 'rgba(120, 53, 15, 0.45)' }} />
                  </View>
                  <Radio color="rgba(255,255,255,0.85)" size={20} />
                </View>

                <View
                  style={{
                    backgroundColor: '#DC2626',
                    borderWidth: 2,
                    borderColor: 'rgba(255,255,255,0.75)',
                    paddingHorizontal: 14,
                    paddingVertical: 5,
                    borderRadius: 14,
                    flexDirection: 'row-reverse',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Text style={{ fontSize: 11, color: '#FEE2E2', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    فصيلة الدم
                  </Text>
                  <Text style={{ fontSize: 22, color: '#FFFFFF', fontWeight: '900' }}>{bloodGroup}</Text>
                </View>
              </View>

              {/* Row 3: Real Portrait Photo + Full Identity */}
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 14 }}>
                <View
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 18,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    borderWidth: 2,
                    borderColor: 'rgba(255,255,255,0.5)',
                    overflow: 'hidden',
                  }}
                >
                  <Image
                    source={photoUrl ? { uri: photoUrl } : DEFAULT_AVATAR}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                </View>

                <View style={{ flex: 1, alignItems: 'flex-end', gap: 2 }}>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: '#FFFFFF', textAlign: 'right', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    {fullNameAr}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#A7F3D0', textAlign: 'right' }}>
                    BENALI Mohamed Amine
                  </Text>
                  <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', textAlign: 'right', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    الميلاد: 14/05/1996 • ذكر • الولاية: {wilaya}
                  </Text>
                </View>
              </View>

              {/* Row 4: Critical Alerts */}
              <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(127, 29, 29, 0.8)',
                    borderWidth: 1,
                    borderColor: 'rgba(248, 113, 113, 0.55)',
                    borderRadius: 12,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    flexDirection: 'row-reverse',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ShieldAlert color="#FCA5A5" size={14} />
                  <Text numberOfLines={1} style={{ flex: 1, fontSize: 11, fontWeight: '800', color: '#FECACA', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {allergies}
                  </Text>
                </View>

                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(120, 53, 15, 0.78)',
                    borderWidth: 1,
                    borderColor: 'rgba(251, 191, 36, 0.5)',
                    borderRadius: 12,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    flexDirection: 'row-reverse',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Heart color="#FDE68A" size={14} />
                  <Text numberOfLines={1} style={{ flex: 1, fontSize: 11, fontWeight: '800', color: '#FEF3C7', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {chronic}
                  </Text>
                </View>
              </View>

              {/* Row 5: Card Number + Expiry + Flip Hint */}
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 8 }}>
                <Text style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: '900', color: '#ECFDF5', letterSpacing: 1.5 }}>
                  9845 2026 7845 1209
                </Text>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
                  <RefreshCw color="#A7F3D0" size={12} />
                  <Text style={{ fontSize: 10, color: '#A7F3D0', fontWeight: '700', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    اضغط لقلب البطاقة
                  </Text>
                </View>
                <Text style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: '800', color: '#FFFFFF' }}>EXP 12/2030</Text>
              </View>
            </Animated.View>

            {/* ================= VERSO (HORIZONTAL LAYOUT, ROTATED 90°) ================= */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 26,
                backgroundColor: '#F8FAFC',
                borderWidth: 2,
                borderColor: '#CBD5E1',
                overflow: 'hidden',
                justifyContent: 'space-between',
                paddingBottom: 14,
                backfaceVisibility: 'hidden',
                opacity: backOpacity,
                transform: [{ perspective: 1200 }, { rotateY: backRotateY }],
              }}
            >
              {/* Magnetic Strip */}
              <View style={{ height: 40, backgroundColor: '#0F172A', paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'monospace' }}>REAYATI HEALTH TRACK // ENCRYPTED 256-BIT</Text>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'monospace' }}>CHIP 8.0</Text>
              </View>

              <View style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10, justifyContent: 'space-between' }}>
                {/* Protection Civile 14 */}
                <View
                  style={{
                    backgroundColor: '#FEF2F2',
                    borderWidth: 1,
                    borderColor: '#FECACA',
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    flexDirection: 'row-reverse',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
                      <AlertTriangle color="#DC2626" size={15} />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: '#7F1D1D', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                        الإسعاف والحماية المدنية • اتصال مجاني
                      </Text>
                    </View>
                  </View>
                  <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FCA5A5', paddingHorizontal: 12, paddingVertical: 2, borderRadius: 10 }}>
                    <Text style={{ fontSize: 20, fontWeight: '900', color: '#DC2626' }}>14</Text>
                  </View>
                </View>

                {/* Emergency Contacts + Treating Doctor Side-by-Side */}
                <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
                  <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, padding: 10, gap: 4 }}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: '#0F172A', textAlign: 'right', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                      أقارب المريض للحالات الحرجة :
                    </Text>
                    <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#334155' }}>فاطمة بن علي (الأم)</Text>
                      <Text style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 12 34 56 78</Text>
                    </View>
                    <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#334155' }}>أحمد بن علي (الأخ)</Text>
                      <Text style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 98 76 54 32</Text>
                    </View>
                  </View>

                  <View style={{ flex: 1, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 14, padding: 10, gap: 3, alignItems: 'flex-end', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: '#065F46', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                      الطبيب المعالج والعلاج :
                    </Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#047857', textAlign: 'right' }}>
                      د. محمد علي • 0661 23 45 67
                    </Text>
                    <Text style={{ fontSize: 10, color: '#334155', textAlign: 'right' }}>
                      SARTEG 80mg • Vitamine D 1000 UI
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    محمي بموجب القانون الجزائري 18-07 (ANPDP)
                  </Text>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
                    <RefreshCw color="#059669" size={12} />
                    <Text style={{ fontSize: 10, color: '#059669', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      اضغط للعودة إلى الوجه الأمامي
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
