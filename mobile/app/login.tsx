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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lock, LogIn, Eye, EyeOff, ShieldCheck, UserCheck, KeyRound } from 'lucide-react-native';
import { apiRequest, setAuthToken, setCurrentSession } from '../services/api';
import { useMobileLanguage, type MobileLang } from '../services/i18n';

const COPY: Record<
  MobileLang,
  {
    brandSub: string;
    cardTitle: string;
    cardSub: string;
    lawTag: string;
    phoneLabel: string;
    phonePlaceholder: string;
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
  }
> = {
  ar: {
    brandSub: 'الملف الطبي الرقمي الوطني',
    cardTitle: 'تسجيل الدخول',
    cardSub: 'فضاء المواطن والمريض المؤمّن',
    lawTag: 'حماية المعطيات الصحية · القانون 18-07',
    phoneLabel: 'رقم التعريف الوطني (NIN) أو الهاتف',
    phonePlaceholder: '1995... أو 0555123456',
    passMode: 'كلمة المرور',
    otpMode: 'رمز التحقق OTP',
    passLabel: 'كلمة المرور',
    otpLabel: 'أدخل رمز التحقق المؤقت',
    otpHint: 'رمز تجريبي: 123456',
    loginBtn: 'تسجيل الدخول',
    demoBtn: 'دخول تجريبي سريع',
    noAccount: 'ليس لديك ملف طبي بعد؟',
    registerLink: 'إنشاء حساب برقم التعريف الوطني (NIN)',
    errTitle: 'تعذر تسجيل الدخول',
    errEmptyPhone: 'يرجى إدخال رقم التعريف الوطني أو الهاتف.',
    errLogin: 'بيانات الدخول غير صحيحة أو الحساب في انتظار مصادقة الإدارة.',
  },
  fr: {
    brandSub: 'Dossier Médical Numérique National',
    cardTitle: 'Connexion',
    cardSub: 'Espace Citoyen & Patient sécurisé',
    lawTag: 'Protection des données · Loi 18-07',
    phoneLabel: 'NIN ou Numéro de téléphone',
    phonePlaceholder: '1995... ou 0555123456',
    passMode: 'Mot de passe',
    otpMode: 'Code OTP',
    passLabel: 'Mot de passe',
    otpLabel: 'Saisir le code OTP reçu',
    otpHint: 'Code de test : 123456',
    loginBtn: 'Se connecter',
    demoBtn: 'Accès démo rapide',
    noAccount: 'Pas encore de dossier médical ?',
    registerLink: 'Créer un compte avec NIN',
    errTitle: 'Échec de connexion',
    errEmptyPhone: 'Veuillez saisir votre NIN ou numéro de téléphone.',
    errLogin: 'Identifiants invalides ou compte en attente de validation.',
  },
  en: {
    brandSub: 'National Digital Medical Record',
    cardTitle: 'Sign In',
    cardSub: 'Secure Citizen & Patient Portal',
    lawTag: 'Data Protection · Law 18-07',
    phoneLabel: 'National ID (NIN) or Phone',
    phonePlaceholder: '1995... or 0555123456',
    passMode: 'Password',
    otpMode: 'OTP Code',
    passLabel: 'Password',
    otpLabel: 'Enter received OTP code',
    otpHint: 'Test code: 123456',
    loginBtn: 'Sign In',
    demoBtn: 'Quick demo access',
    noAccount: 'No medical record yet?',
    registerLink: 'Create account with NIN',
    errTitle: 'Login failed',
    errEmptyPhone: 'Please enter your NIN or phone number.',
    errLogin: 'Invalid credentials or account pending approval.',
  },
};

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lang, setLang, dir, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp] = useState(['1', '2', '3', '4', '5', '6']);
  const [loading, setLoading] = useState(false);

  const copy = COPY[lang];

  const handleLogin = async (overridePhone?: string, overridePass?: string) => {
    const targetPhone = overridePhone ?? phone;
    const targetPass = overridePass ?? (authMode === 'OTP' ? '123456' : password);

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
      const isNetworkErr = !err?.response;
      const msg = isNetworkErr
        ? lang === 'ar'
          ? 'تعذر الاتصال بالخادم السحابي (قد يكون في وضع السكون، أعد المحاولة بعد ثوانٍ).'
          : lang === 'en'
            ? 'Unable to reach the cloud server (waking up, please retry in a few seconds).'
            : 'Impossible de joindre le serveur cloud (réveil en cours, réessayez dans quelques secondes).'
        : err?.response?.data?.message || copy.errLogin;
      Alert.alert(copy.errTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Institutional Emerald Header */}
        <View
          style={{
            backgroundColor: '#064E3B',
            paddingTop: Math.max(insets.top, 20) + 14,
            paddingBottom: 42,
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
              borderRadius: 10,
              padding: 3,
              alignSelf: isRTL ? 'flex-start' : 'flex-end',
              marginBottom: 14,
            }}
          >
            {(['ar', 'fr', 'en'] as MobileLang[]).map((l) => (
              <TouchableOpacity
                key={l}
                onPress={() => setLang(l)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 8,
                  backgroundColor: lang === l ? '#FFFFFF' : 'transparent',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '800', color: lang === l ? '#064E3B' : '#D1FAE5' }}>
                  {l === 'ar' ? 'عربي' : l.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Clean Frameless Reayati Icon */}
          <Image
            source={require('../assets/reayati-icon.png')}
            style={{ width: 84, height: 84, marginBottom: 10 }}
            resizeMode="contain"
          />

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 25, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 }}>
              Reayati
            </Text>
            <Text style={{ fontSize: 21, fontWeight: '800', color: '#6EE7B7', fontFamily: 'Cairo_700Bold' }}>
              رعايتي
            </Text>
          </View>
          <Text
            style={{
              fontSize: 12,
              color: '#D1FAE5',
              marginTop: 4,
              fontWeight: '600',
              ...(fontBold ? { fontFamily: fontBold } : {}),
            }}
          >
            {copy.brandSub}
          </Text>
        </View>

        {/* Clean Professional Login Card */}
        <View style={{ paddingHorizontal: 20, marginTop: -22, flex: 1, justifyContent: 'space-between', paddingBottom: Math.max(insets.bottom, 16) + 12 }}>
          <View
            style={{
              backgroundColor: '#FFFFFF',
              padding: 22,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.06,
              shadowRadius: 18,
              elevation: 4,
            }}
          >
            <View style={{ marginBottom: 18, width: '100%', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '900',
                  color: '#0F172A',
                  width: '100%',
                  textAlign: isRTL ? 'right' : 'left',
                  ...(fontBlack ? { fontFamily: fontBlack } : {}),
                }}
              >
                {copy.cardTitle}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: '#64748B',
                  marginTop: 2,
                  width: '100%',
                  textAlign: isRTL ? 'right' : 'left',
                  ...(fontRegular ? { fontFamily: fontRegular } : {}),
                }}
              >
                {copy.cardSub}
              </Text>
            </View>

            {/* Mode Switcher */}
            <View
              style={{
                flexDirection: isRTL ? 'row-reverse' : 'row',
                backgroundColor: '#F1F5F9',
                borderRadius: 12,
                padding: 3,
                marginBottom: 18,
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

            {/* Identifier (NIN or Phone) */}
            <Text
              style={{
                fontSize: 11,
                fontWeight: '800',
                color: '#334155',
                marginBottom: 6,
                width: '100%',
                textAlign: isRTL ? 'right' : 'left',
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
                paddingHorizontal: 12,
                marginBottom: 14,
                gap: 10,
              }}
            >
              <UserCheck color="#64748B" size={18} />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder={copy.phonePlaceholder}
                placeholderTextColor="#94A3B8"
                keyboardType="default"
                autoCapitalize="none"
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#0F172A',
                  textAlign: isRTL ? 'right' : 'left',
                  writingDirection: dir,
                  ...(fontRegular ? { fontFamily: fontRegular } : {}),
                }}
              />
            </View>

            {authMode === 'PASSWORD' ? (
              <>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: '#334155',
                    marginBottom: 6,
                    width: '100%',
                    textAlign: isRTL ? 'right' : 'left',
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
                    paddingHorizontal: 12,
                    marginBottom: 20,
                    gap: 10,
                  }}
                >
                  <Lock color="#64748B" size={18} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      fontSize: 14,
                      fontWeight: '600',
                      color: '#0F172A',
                      textAlign: isRTL ? 'right' : 'left',
                      writingDirection: dir,
                    }}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                    {showPassword ? <EyeOff color="#64748B" size={18} /> : <Eye color="#64748B" size={18} />}
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: '#334155',
                    marginBottom: 8,
                    textAlign: 'center',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {copy.otpLabel}
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 4 }}>
                  {otp.map((d, i) => (
                    <View
                      key={i}
                      style={{
                        width: 40,
                        height: 46,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: '#10B981',
                        backgroundColor: '#ECFDF5',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 18, fontWeight: '900', color: '#064E3B' }}>{d}</Text>
                    </View>
                  ))}
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    color: '#64748B',
                    textAlign: 'center',
                    marginTop: 6,
                    ...(fontRegular ? { fontFamily: fontRegular } : {}),
                  }}
                >
                  {copy.otpHint}
                </Text>
              </View>
            )}

            {/* Primary CTA */}
            <TouchableOpacity
              onPress={() => handleLogin()}
              disabled={loading}
              style={{
                backgroundColor: '#059669',
                paddingVertical: 14,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: isRTL ? 'row-reverse' : 'row',
                gap: 8,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <LogIn color="#FFFFFF" size={18} />
                  <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {copy.loginBtn}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Discreet 1-tap Demo Link */}
            <TouchableOpacity
              onPress={() => handleLogin('0555123456', 'password123')}
              disabled={loading}
              style={{
                marginTop: 12,
                paddingVertical: 10,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: isRTL ? 'row-reverse' : 'row',
                gap: 6,
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#E2E8F0',
              }}
            >
              <KeyRound color="#059669" size={14} />
              <Text style={{ color: '#065F46', fontSize: 12, fontWeight: '700', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.demoBtn}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Register & Law 18-07 Footer */}
          <View style={{ alignItems: 'center', marginTop: 22 }}>
            <Text style={{ fontSize: 12, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {copy.noAccount}
            </Text>
            <TouchableOpacity onPress={() => router.push('/register')} style={{ marginTop: 6 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#059669', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {copy.registerLink}
              </Text>
            </TouchableOpacity>

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 5, marginTop: 16 }}>
              <ShieldCheck color="#94A3B8" size={14} />
              <Text style={{ fontSize: 11, color: '#94A3B8', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.lawTag}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
