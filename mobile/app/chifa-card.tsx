import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Radio, AlertTriangle, Heart, User, ShieldAlert, RefreshCw, X } from 'lucide-react-native';
import { getCurrentSession } from '../services/api';
import { useMobileLanguage } from '../services/i18n';

export default function SmartEmergencyCardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const session = getCurrentSession();

  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const fullNameAr = session.user
    ? `${session.user.firstName || ''} ${session.user.lastName || ''}`.trim()
    : 'محمد أمين بن علي';
  const bloodGroup = session.profile?.bloodGroup || 'O+';
  const wilaya = session.profile?.wilaya || 'سطيف (Sétif)';
  const allergies = session.profile?.allergies || 'حساسية بنسلين (Pénicilline)';
  const chronic = session.profile?.chronicDiseases || 'ارتفاع ضغط الدم (HTA)';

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

      {/* Full-Height Vertical 3D Flip Card */}
      <Pressable onPress={toggleFlip} style={{ flex: 1 }}>
        <View style={{ flex: 1, position: 'relative' }}>
          {/* ================= RECTO (FACE AVANT) ================= */}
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
              padding: 22,
              justifyContent: 'space-between',
              backfaceVisibility: 'hidden',
              opacity: frontOpacity,
              transform: [{ perspective: 1200 }, { rotateY: frontRotateY }],
            }}
          >
            {/* Header Officiel */}
            <View style={{ borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)', paddingBottom: 14, paddingTop: 22 }}>
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 13, color: '#D1FAE5', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    الجمهورية الجزائرية الديمقراطية الشعبية
                  </Text>
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                    RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE
                  </Text>
                  <Text style={{ fontSize: 12, color: '#6EE7B7', fontWeight: '900', marginTop: 4, ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    وزارة الصحة • بطاقة الطوارئ الذكية
                  </Text>
                </View>
                <View style={{ alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 22 }}>🇩🇿</Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                    <Text style={{ fontSize: 9, color: '#A7F3D0', fontFamily: 'monospace', fontWeight: '700' }}>NFC • RFID</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* EMV Chip + Contactless + Giant Blood Group */}
            <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
                <View
                  style={{
                    width: 54,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: '#EAB308',
                    borderWidth: 1,
                    borderColor: '#FEF08A',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(120, 53, 15, 0.45)' }} />
                </View>
                <Radio color="rgba(255,255,255,0.85)" size={22} />
              </View>

              <View
                style={{
                  backgroundColor: '#DC2626',
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.7)',
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 18,
                  flexDirection: 'row-reverse',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Text style={{ fontSize: 12, color: '#FEE2E2', fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  فصيلة الدم
                </Text>
                <Text style={{ fontSize: 26, color: '#FFFFFF', fontWeight: '900' }}>{bloodGroup}</Text>
              </View>
            </View>

            {/* Patient Biometric Identity */}
            <View
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderRadius: 22,
                padding: 16,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.2)',
                flexDirection: 'row-reverse',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <View
                style={{
                  width: 76,
                  height: 84,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.4)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <User color="#FFFFFF" size={38} />
                <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 2 }}>
                  <Text style={{ fontSize: 8, color: '#FFFFFF', textAlign: 'center', fontFamily: 'monospace' }}>REAYATI-DZ</Text>
                </View>
              </View>

              <View style={{ flex: 1, alignItems: 'flex-end', gap: 3 }}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: '#FFFFFF', textAlign: 'right', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {fullNameAr}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#A7F3D0', textAlign: 'right' }}>
                  BENALI Mohamed Amine
                </Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.9)', textAlign: 'right', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  الميلاد: 14/05/1996 • ذكر
                </Text>
                <Text style={{ fontSize: 12, color: '#6EE7B7', fontWeight: '700', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  الولاية: {wilaya}
                </Text>
              </View>
            </View>

            {/* Critical Medical Alerts */}
            <View style={{ gap: 10 }}>
              <View
                style={{
                  backgroundColor: 'rgba(127, 29, 29, 0.78)',
                  borderWidth: 1,
                  borderColor: 'rgba(248, 113, 113, 0.55)',
                  borderRadius: 16,
                  padding: 12,
                  flexDirection: 'row-reverse',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <ShieldAlert color="#FCA5A5" size={18} />
                <Text style={{ flex: 1, fontSize: 12, fontWeight: '800', color: '#FECACA', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {allergies}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: 'rgba(120, 53, 15, 0.75)',
                  borderWidth: 1,
                  borderColor: 'rgba(251, 191, 36, 0.5)',
                  borderRadius: 16,
                  padding: 12,
                  flexDirection: 'row-reverse',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Heart color="#FDE68A" size={18} />
                <Text style={{ flex: 1, fontSize: 12, fontWeight: '800', color: '#FEF3C7', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {chronic}
                </Text>
              </View>
            </View>

            {/* Footer Card Number + Tap to Flip Hint */}
            <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 12, gap: 8 }}>
              <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.65)', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    رقم بطاقة الطوارئ الذكية
                  </Text>
                  <Text style={{ fontSize: 15, fontFamily: 'monospace', fontWeight: '900', color: '#ECFDF5', letterSpacing: 1.5 }}>
                    9845 2026 7845 1209
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-start' }}>
                  <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.65)' }}>EXP</Text>
                  <Text style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: '800', color: '#FFFFFF' }}>12/2030</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: 0.85 }}>
                <RefreshCw color="#A7F3D0" size={13} />
                <Text style={{ fontSize: 11, color: '#A7F3D0', fontWeight: '700', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  اضغط على البطاقة لقلبها (الوجه الخلفي)
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* ================= VERSO (FACE ARRIÈRE) ================= */}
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
              paddingBottom: 20,
              backfaceVisibility: 'hidden',
              opacity: backOpacity,
              transform: [{ perspective: 1200 }, { rotateY: backRotateY }],
            }}
          >
            {/* Black Magnetic Strip */}
            <View style={{ height: 52, backgroundColor: '#0F172A', paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'monospace' }}>REAYATI // ENCRYPTED 256-BIT</Text>
              <Text style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'monospace' }}>CHIP 8.0</Text>
            </View>

            <View style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 16, justifyContent: 'space-between' }}>
              {/* Protection Civile 14 */}
              <View
                style={{
                  backgroundColor: '#FEF2F2',
                  borderWidth: 1,
                  borderColor: '#FECACA',
                  borderRadius: 18,
                  padding: 14,
                  flexDirection: 'row-reverse',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle color="#DC2626" size={16} />
                    <Text style={{ fontSize: 13, fontWeight: '900', color: '#7F1D1D', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                      الإسعاف والحماية المدنية
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11, color: '#B91C1C', marginTop: 2, ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    اتصال فوري ومجاني من أي هاتف
                  </Text>
                </View>
                <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FCA5A5', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 }}>
                  <Text style={{ fontSize: 24, fontWeight: '900', color: '#DC2626' }}>14</Text>
                </View>
              </View>

              {/* Emergency Family Contacts */}
              <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 18, padding: 14, gap: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: '#0F172A', textAlign: 'right', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  أقارب المريض للحالات الحرجة :
                </Text>
                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>فاطمة بن علي (الأم)</Text>
                  <Text style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 12 34 56 78</Text>
                </View>
                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>أحمد بن علي (الأخ)</Text>
                  <Text style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: '800', color: '#059669' }}>06 98 76 54 32</Text>
                </View>
              </View>

              {/* Active Medications & Treating Doctor */}
              <View style={{ backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 18, padding: 14, gap: 6, alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: '#065F46', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  الطبيب المعالج والعلاج الدائم :
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#047857', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  د. محمد علي (سطيف) • 0661 23 45 67
                </Text>
                <Text style={{ fontSize: 11, color: '#334155', textAlign: 'right' }}>
                  SARTEG 80mg (Valsartan) • Vitamine D 1000 UI
                </Text>
              </View>

              <Text style={{ fontSize: 10, color: '#64748B', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                محمي بموجب القانون الجزائري 18-07 لحماية المعطيات الصحية (ANPDP)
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
