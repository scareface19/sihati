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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest, setAuthToken, setCurrentSession } from '../services/api';
import { useMobileLanguage, type MobileLang } from '../services/i18n';

type Lang = MobileLang;

const COPY: Record<
  Lang,
  {
    brandSub: string;
    heroTitle: string;
    lawTag: string;
    phoneLabel: string;
    passMode: string;
    otpMode: string;
    passLabel: string;
    otpLabel: string;
    otpHint: string;
    loginBtn: string;
    demoBtn: string;
    noAccount: string;
    registerLink: string;
    errTitle: string;
    errEmptyPhone: string;
    errLogin: string;
    showPass: string;
    hidePass: string;
  }
> = {
  ar: {
    brandSub: 'الملف الطبي الرقمي الوطني',
    heroTitle: 'فضاء المريض والمواطن',
    lawTag: 'حماية المعطيات · القانون 18-07',
    phoneLabel: 'رقم التعريف الوطني (NIN) أو رقم الهاتف',
    passMode: 'كلمة المرور',
    otpMode: 'رمز التحقق (OTP)',
    passLabel: 'كلمة المرور',
    otpLabel: 'أدخل رمز التحقق المؤقت',
    otpHint: 'رمز تجريبي: 123456',
    loginBtn: 'تسجيل الدخول',
    demoBtn: '⚡ دخول تجريبي للمريض (نقرة واحدة)',
    noAccount: 'ليس لديك ملف طبي بعد؟',
    registerLink: 'إنشاء حساب برقم التعريف الوطني (NIN) ←',
    errTitle: 'فشل تسجيل الدخول',
    errEmptyPhone: 'يرجى إدخال رقم الهاتف.',
    errLogin: 'بيانات الدخول غير صحيحة أو الحساب في انتظار موافقة الإدارة.',
    showPass: 'إظهار',
    hidePass: 'إخفاء',
  },
  fr: {
    brandSub: 'Dossier Médical Numérique National',
    heroTitle: 'Espace Mobile Citoyen & Patient',
    lawTag: 'Protection des données · Loi 18-07',
    phoneLabel: 'NIN ou Numéro de téléphone',
    passMode: 'Mot de passe',
    otpMode: 'Code OTP',
    passLabel: 'Mot de passe',
    otpLabel: 'Saisir le code OTP reçu',
    otpHint: 'Code de test : 123456',
    loginBtn: 'Se connecter',
    demoBtn: '⚡ Compte démo Patient (1 clic)',
    noAccount: 'Pas encore de dossier médical ?',
    registerLink: 'Créer mon compte avec NIN →',
    errTitle: 'Échec de connexion',
    errEmptyPhone: 'Veuillez saisir votre numéro de téléphone.',
    errLogin: 'Identifiants invalides ou compte en attente de validation.',
    showPass: 'Afficher',
    hidePass: 'Masquer',
  },
  en: {
    brandSub: 'National Digital Medical Record',
    heroTitle: 'Citizen & Patient Mobile Portal',
    lawTag: 'Data Protection · Law 18-07',
    phoneLabel: 'National ID (NIN) or Phone',
    passMode: 'Password',
    otpMode: 'OTP Code',
    passLabel: 'Password',
    otpLabel: 'Enter received OTP code',
    otpHint: 'Test code: 123456',
    loginBtn: 'Sign In',
    demoBtn: '⚡ Quick Patient Demo (1-click)',
    noAccount: 'No medical record yet?',
    registerLink: 'Create account with NIN →',
    errTitle: 'Login failed',
    errEmptyPhone: 'Please enter your phone number.',
    errLogin: 'Invalid credentials or account pending admin approval.',
    showPass: 'Show',
    hidePass: 'Hide',
  },
};

export default function LoginScreen() {
  const router = useRouter();
  const { lang, setLang, dir, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [phone, setPhone] = useState('0555123456');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [otp] = useState(['1', '2', '3', '4', '5', '6']);
  const [loading, setLoading] = useState(false);

  const copy = COPY[lang];

  const handleLogin = async (overridePhone?: string, overridePass?: string) => {
    const targetPhone = overridePhone || phone;
    const targetPass = overridePass || (authMode === 'OTP' ? '123456' : password);

    if (!targetPhone.trim()) {
      Alert.alert(copy.errTitle, copy.errEmptyPhone);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest({
        method: 'POST',
        url: '/auth/login',
        data: {
          phoneOrEmail: targetPhone.trim(),
          password: targetPass,
        },
      });

      const { accessToken, user, status } = data;
      if (!accessToken || user?.isActive === false || status === 'PENDING_VALIDATION') {
        router.push({
          pathname: '/pending-validation',
          params: {
            name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
            phone: user?.phone || targetPhone,
          },
        });
        return;
      }

      setAuthToken(accessToken);
      setCurrentSession(user);
      router.replace('/(tabs)');
    } catch (err: any) {
      const msg = err?.response?.data?.message || copy.errLogin;
      Alert.alert(copy.errTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#F8FAFC', direction: dir }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Institutional Emerald Header matching Reayati Web */}
        <View
          style={{
            backgroundColor: '#064E3B',
            paddingTop: 52,
            paddingBottom: 34,
            paddingHorizontal: 24,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
            alignItems: 'center',
          }}
        >
          {/* Language Switcher */}
          <View
            style={{
              flexDirection: isRTL ? 'row-reverse' : 'row',
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: 12,
              padding: 3,
              alignSelf: isRTL ? 'flex-start' : 'flex-end',
              marginBottom: 12,
            }}
          >
            {(['ar', 'fr', 'en'] as Lang[]).map((l) => (
              <TouchableOpacity
                key={l}
                onPress={() => setLang(l)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 9,
                  backgroundColor: lang === l ? '#FFFFFF' : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: lang === l ? '#064E3B' : '#D1FAE5',
                  }}
                >
                  {l === 'ar' ? 'عربي' : l.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Clean Frameless Reayati Icon */}
          <Image
            source={require('../assets/reayati-icon.png')}
            style={{ width: 92, height: 92, marginBottom: 10 }}
            resizeMode="contain"
          />

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 26, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 }}>
              Reayati
            </Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#6EE7B7', fontFamily: 'Cairo_700Bold' }}>
              رعايتي
            </Text>
          </View>
          <Text style={{ fontSize: 12, color: '#D1FAE5', marginTop: 4, fontWeight: '600', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {copy.brandSub}
          </Text>
          <Text style={{ fontSize: 15, color: '#FFFFFF', marginTop: 10, fontWeight: '800', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            {copy.heroTitle}
          </Text>
        </View>

        {/* Login Card */}
        <View style={{ padding: 20, marginTop: -14 }}>
          <View
            style={{
              backgroundColor: '#FFFFFF',
              padding: 20,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.06,
              shadowRadius: 16,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '800',
                color: '#334155',
                marginBottom: 8,
                textAlign: lang === 'ar' ? 'right' : 'left',
                ...(fontBold ? { fontFamily: fontBold } : {}),
              }}
            >
              {copy.phoneLabel}
            </Text>
            <View
              style={{
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 14,
                backgroundColor: '#F8FAFC',
                overflow: 'hidden',
                marginBottom: 16,
              }}
            >
              <View
                style={{
                  backgroundColor: '#ECFDF5',
                  paddingHorizontal: 12,
                  paddingVertical: 14,
                  borderLeftWidth: isRTL ? 1 : 0,
                  borderRightWidth: isRTL ? 0 : 1,
                  borderColor: '#CBD5E1',
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#065F46' }}>ID / DZ</Text>
              </View>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="1995... (NIN) / 0555123456"
                keyboardType="default"
                autoCapitalize="none"
                style={{
                  flex: 1,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#0F172A',
                  textAlign: isRTL ? 'right' : 'left',
                  writingDirection: dir,
                }}
              />
            </View>

            {/* Mode Switcher */}
            <View
              style={{
                flexDirection: isRTL ? 'row-reverse' : 'row',
                backgroundColor: '#F1F5F9',
                borderRadius: 12,
                padding: 3,
                marginBottom: 16,
              }}
            >
              <TouchableOpacity
                onPress={() => setAuthMode('PASSWORD')}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: authMode === 'PASSWORD' ? '#FFFFFF' : 'transparent',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '800',
                    color: authMode === 'PASSWORD' ? '#059669' : '#64748B',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {copy.passMode}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAuthMode('OTP')}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: authMode === 'OTP' ? '#FFFFFF' : 'transparent',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '800',
                    color: authMode === 'OTP' ? '#059669' : '#64748B',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {copy.otpMode}
                </Text>
              </TouchableOpacity>
            </View>

            {authMode === 'PASSWORD' ? (
              <>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: '#334155',
                    marginBottom: 8,
                    textAlign: lang === 'ar' ? 'right' : 'left',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {copy.passLabel}
                </Text>
                <View
                  style={{
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    borderRadius: 14,
                    backgroundColor: '#F8FAFC',
                    marginBottom: 20,
                    paddingLeft: isRTL ? 12 : 0,
                    paddingRight: isRTL ? 0 : 12,
                  }}
                >
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    style={{
                      flex: 1,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      fontSize: 15,
                      fontWeight: '600',
                      color: '#0F172A',
                      textAlign: isRTL ? 'right' : 'left',
                      writingDirection: dir,
                    }}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {showPassword ? copy.hidePass : copy.showPass}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 8, textAlign: 'center' }}>
                  {copy.otpLabel}
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 6 }}>
                  {otp.map((d, i) => (
                    <View
                      key={i}
                      style={{
                        width: 42,
                        height: 48,
                        borderRadius: 12,
                        borderWidth: 2,
                        borderColor: '#A7F3D0',
                        backgroundColor: '#ECFDF5',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 18, fontWeight: '900', color: '#059669' }}>{d}</Text>
                    </View>
                  ))}
                </View>
                <Text style={{ fontSize: 11, color: '#64748B', textAlign: 'center', marginTop: 4 }}>
                  {copy.otpHint}
                </Text>
              </View>
            )}

            {/* Login Button */}
            <TouchableOpacity
              onPress={() => handleLogin()}
              disabled={loading}
              style={{
                backgroundColor: '#059669',
                paddingVertical: 15,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.loginBtn}
                </Text>
              )}
            </TouchableOpacity>

            {/* Demo Button */}
            <TouchableOpacity
              onPress={() => handleLogin('0555123456', 'password123')}
              disabled={loading}
              style={{
                backgroundColor: '#ECFDF5',
                paddingVertical: 13,
                borderRadius: 14,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#A7F3D0',
              }}
            >
              <Text style={{ color: '#065F46', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.demoBtn}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Register Link & Law 18-07 Footer */}
          <View style={{ alignItems: 'center', marginTop: 20, marginBottom: 16 }}>
            <Text style={{ fontSize: 13, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>{copy.noAccount}</Text>
            <TouchableOpacity onPress={() => router.push('/register')} style={{ marginTop: 6 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#059669', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {copy.registerLink}
              </Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 14, ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {copy.lawTag}
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
