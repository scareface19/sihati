import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Pressable,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Radio, AlertTriangle, Heart, User, ShieldAlert, RefreshCw, X } from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../services/api';
import { useMobileLanguage } from '../services/i18n';

export default function SmartEmergencyCardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#0F172A',
        paddingTop: Math.max(insets.top, 14) + 8,
        paddingBottom: Math.max(insets.bottom, 14) + 8,
        paddingHorizontal: 14,
      }}
    >
      {/* Minimal floating close button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          top: Math.max(insets.top, 14) + 16,
          left: 22,
          zIndex: 50,
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.25)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X color="#FFFFFF" size={18} />
      </TouchableOpacity>

      {/* Full-Height Vertical 3D Flip Card (Vertical Component Stack) */}
      <Pressable onPress={toggleFlip} style={{ flex: 1 }}>
        <View style={{ flex: 1, position: 'relative' }}>
          {/* ================= RECTO (PORTRAIT VERTICAL) ================= */}
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 30,
              backgroundColor: '#064E3B',
              borderWidth: 2,
              borderColor: 'rgba(52, 211, 153, 0.45)',
              padding: 20,
              justifyContent: 'space-between',
              alignItems: 'center',
              backfaceVisibility: 'hidden',
              opacity: frontOpacity,
              transform: [{ perspective: 1200 }, { rotateY: frontRotateY }],
            }}
          >
            {/* 1. Official Header (Vertical) */}
            <View style={{ width: '100%', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)', paddingBottom: 12, paddingTop: 12, gap: 4 }}>
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
                <Text style={{ fontSize: 22 }}>🇩🇿</Text>
              </View>
              <Text style={{ fontSize: 13, color: '#D1FAE5', fontWeight: '800', textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                الجمهورية الجزائرية الديمقراطية الشعبية
              </Text>
              <Text style={{ fontSize: 12, color: '#6EE7B7', fontWeight: '900', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                وزارة الصحة • بطاقة الطوارئ الذكية
              </Text>
              <View style={{ backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 8, marginTop: 2 }}>
                <Text style={{ fontSize: 9, color: '#A7F3D0', fontFamily: 'monospace', fontWeight: '700' }}>NFC • RFID • SMART CARD</Text>
              </View>
            </View>

            {/* 2. EMV Chip + Giant Blood Group (Vertical Stack) */}
            <View style={{ alignItems: 'center', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View
                  style={{
                    width: 52,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: '#EAB308',
                    borderWidth: 1,
                    borderColor: '#FEF08A',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(120, 53, 15, 0.45)' }} />
                </View>
                <Radio color="rgba(255,255,255,0.85)" size={20} />
              </View>

              <View
                style={{
                  backgroundColor: '#DC2626',
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.75)',
                  paddingHorizontal: 22,
                  paddingVertical: 6,
                  borderRadius: 18,
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 10, color: '#FEE2E2', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  فصيلة الدم
                </Text>
                <Text style={{ fontSize: 26, color: '#FFFFFF', fontWeight: '900', lineHeight: 30 }}>{bloodGroup}</Text>
              </View>
            </View>

            {/* 3. Patient Biometric Identity (Vertical Stack) */}
            <View
              style={{
                width: '100%',
                backgroundColor: 'rgba(255,255,255,0.09)',
                borderRadius: 22,
                padding: 14,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <View
                style={{
                  width: 74,
                  height: 74,
                  borderRadius: 20,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.45)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {photoUrl ? (
                  <Image source={{ uri: photoUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                ) : (
                  <User color="#FFFFFF" size={34} />
                )}
              </View>
              <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {fullNameAr}
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#A7F3D0', textAlign: 'center' }}>
                BENALI Mohamed Amine
              </Text>
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                الميلاد: 14/05/1996 • الولاية: {wilaya}
              </Text>
            </View>

            {/* 4. Critical Alerts (Vertical Stack) */}
            <View style={{ width: '100%', gap: 8 }}>
              <View
                style={{
                  backgroundColor: 'rgba(127, 29, 29, 0.8)',
                  borderWidth: 1,
                  borderColor: 'rgba(248, 113, 113, 0.55)',
                  borderRadius: 14,
                  paddingVertical: 9,
                  paddingHorizontal: 12,
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <ShieldAlert color="#FCA5A5" size={16} />
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#FECACA', textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {allergies}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: 'rgba(120, 53, 15, 0.78)',
                  borderWidth: 1,
                  borderColor: 'rgba(251, 191, 36, 0.5)',
                  borderRadius: 14,
                  paddingVertical: 9,
                  paddingHorizontal: 12,
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Heart color="#FDE68A" size={16} />
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#FEF3C7', textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {chronic}
                </Text>
              </View>
            </View>

            {/* 5. Footer Card Number + Tap to Flip (Vertical) */}
            <View style={{ width: '100%', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 10, alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 14, fontFamily: 'monospace', fontWeight: '900', color: '#ECFDF5', letterSpacing: 1.5 }}>
                9845 2026 7845 1209 • EXP 12/2030
              </Text>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6, opacity: 0.9 }}>
                <RefreshCw color="#A7F3D0" size={13} />
                <Text style={{ fontSize: 11, color: '#A7F3D0', fontWeight: '700', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  اضغط على البطاقة لقلبها
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* ================= VERSO (PORTRAIT VERTICAL) ================= */}
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 30,
              backgroundColor: '#F8FAFC',
              borderWidth: 2,
              borderColor: '#CBD5E1',
              overflow: 'hidden',
              justifyContent: 'space-between',
              paddingBottom: 18,
              backfaceVisibility: 'hidden',
              opacity: backOpacity,
              transform: [{ perspective: 1200 }, { rotateY: backRotateY }],
            }}
          >
            {/* Magnetic Strip */}
            <View style={{ height: 48, backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'monospace', letterSpacing: 1.5 }}>
                REAYATI // ENCRYPTED 256-BIT // CHIP 8.0
              </Text>
            </View>

            <View style={{ flex: 1, paddingHorizontal: 18, paddingVertical: 14, justifyContent: 'space-between', alignItems: 'center' }}>
              {/* 1. Protection Civile 14 (Vertical) */}
              <View
                style={{
                  width: '100%',
                  backgroundColor: '#FEF2F2',
                  borderWidth: 1,
                  borderColor: '#FECACA',
                  borderRadius: 20,
                  padding: 14,
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <AlertTriangle color="#DC2626" size={22} />
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#7F1D1D', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  الإسعاف والحماية المدنية
                </Text>
                <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FCA5A5', paddingHorizontal: 22, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ fontSize: 26, fontWeight: '900', color: '#DC2626' }}>14</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#B91C1C', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  اتصال فوري ومجاني من أي هاتف
                </Text>
              </View>

              {/* 2. Emergency Contacts (Vertical) */}
              <View style={{ width: '100%', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 20, padding: 14, alignItems: 'center', gap: 10 }}>
                <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  أقارب المريض للحالات الحرجة
                </Text>
                <View style={{ width: '100%', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 8, gap: 2 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>فاطمة بن علي (الأم)</Text>
                  <Text style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 12 34 56 78</Text>
                </View>
                <View style={{ width: '100%', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 8, gap: 2 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>أحمد بن علي (الأخ)</Text>
                  <Text style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 98 76 54 32</Text>
                </View>
              </View>

              {/* 3. Treating Doctor & Active Meds (Vertical) */}
              <View style={{ width: '100%', backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 20, padding: 14, alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: '#065F46', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  الطبيب المعالج والعلاج الدائم
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#047857', textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  د. محمد علي (سطيف) • 0661 23 45 67
                </Text>
                <Text style={{ fontSize: 11, color: '#334155', textAlign: 'center' }}>
                  SARTEG 80mg (Valsartan) • Vitamine D 1000 UI
                </Text>
              </View>

              <Text style={{ fontSize: 10, color: '#64748B', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                محمي بموجب القانون الجزائري 18-07 (ANPDP)
              </Text>
            </View>

            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <RefreshCw color="#059669" size={14} />
              <Text style={{ fontSize: 11, color: '#059669', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                اضغط للعودة إلى الوجه الأمامي
              </Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </View>
  );
}
