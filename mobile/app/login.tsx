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
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest, setAuthToken, setCurrentSession } from '../services/api';

export default function LoginScreen() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [phone, setPhone] = useState('0555123456');
  const [password, setPassword] = useState('password123');
  const [otp, setOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (overridePhone?: string, overridePass?: string) => {
    const targetPhone = overridePhone || phone;
    const targetPass = overridePass || (authMode === 'OTP' ? '123456' : password);

    if (!targetPhone.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre numéro de téléphone.');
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
      setAuthToken(accessToken);
      setCurrentSession(user);

      if (user?.isActive === false || status === 'PENDING_VALIDATION') {
        router.push({
          pathname: '/pending-validation',
          params: {
            name: `${user.firstName} ${user.lastName}`,
            phone: user.phone,
          },
        });
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Identifiants invalides ou serveur indisponible.';
      Alert.alert('Échec de connexion', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    handleLogin('0555123456', 'password123');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
        {/* Logo SIHATI */}
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: '#F0F9FF',
              borderWidth: 2,
              borderColor: '#BAE6FD',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 36, color: '#0284C7', fontWeight: '900' }}>+</Text>
          </View>
          <Text style={{ fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5, fontFamily: 'Cairo_900Black' }}>
            SIHATI • صحّتي
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, maxWidth: 280, fontFamily: 'Cairo_600SemiBold' }}>
            فضاء المواطن والملف الطبي الرقمي الوطني
          </Text>
        </View>

        {/* Formulaire */}
        <View style={{ backgroundColor: '#FFFFFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'Cairo_700Bold' }}>
            رقم الهاتف / Numéro de téléphone
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 14, backgroundColor: '#FFFFFF', overflow: 'hidden', marginBottom: 16 }}>
            <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 14, borderRightWidth: 1, borderRightColor: '#CBD5E1' }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#334155' }}>+213</Text>
            </View>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="0555 12 34 56"
              keyboardType="phone-pad"
              style={{ flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontWeight: '600', color: '#0F172A' }}
            />
          </View>

          {/* Mode Switcher */}
          <View style={{ flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 3, marginBottom: 16 }}>
            <TouchableOpacity
              onPress={() => setAuthMode('PASSWORD')}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === 'PASSWORD' ? '#FFFFFF' : 'transparent', alignItems: 'center' }}
            >
              <Text style={{ fontSize: 12, fontWeight: '800', color: authMode === 'PASSWORD' ? '#0284C7' : '#64748B', fontFamily: 'Cairo_700Bold' }}>
                كلمة المرور
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setAuthMode('OTP')}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === 'OTP' ? '#FFFFFF' : 'transparent', alignItems: 'center' }}
            >
              <Text style={{ fontSize: 12, fontWeight: '800', color: authMode === 'OTP' ? '#0284C7' : '#64748B', fontFamily: 'Cairo_700Bold' }}>
                رمز التحقق (OTP)
              </Text>
            </TouchableOpacity>
          </View>

          {authMode === 'PASSWORD' ? (
            <>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'Cairo_700Bold' }}>
                كلمة المرور / Mot de passe
              </Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 14, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontWeight: '600', color: '#0F172A', marginBottom: 20 }}
              />
            </>
          ) : (
            <View style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8 }}>
                Saisir le Code OTP reçu / رمز التحقق
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 6 }}>
                {otp.map((d, i) => (
                  <View
                    key={i}
                    style={{ width: 42, height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#BAE6FD', backgroundColor: '#F0F9FF', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Text style={{ fontSize: 18, fontWeight: '900', color: '#0284C7' }}>{d}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ fontSize: 11, color: '#64748B', textAlign: 'center', marginTop: 4 }}>
                Code de test : <Text style={{ fontWeight: '800', color: '#0284C7' }}>123456</Text>
              </Text>
            </View>
          )}

          {/* Bouton Connexion */}
          <TouchableOpacity
            onPress={() => handleLogin()}
            disabled={loading}
            style={{ backgroundColor: '#0284C7', paddingVertical: 15, borderRadius: 14, alignItems: 'center', marginBottom: 12 }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', fontFamily: 'Cairo_700Bold' }}>
                تسجيل الدخول / Se Connecter
              </Text>
            )}
          </TouchableOpacity>

          {/* Bouton Compte Démo */}
          <TouchableOpacity
            onPress={handleDemoLogin}
            disabled={loading}
            style={{ backgroundColor: '#F0F9FF', paddingVertical: 13, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: '#BAE6FD' }}
          >
            <Text style={{ color: '#0369A1', fontSize: 13, fontWeight: '800', fontFamily: 'Cairo_700Bold' }}>
              ⚡ حساب تجريبي للمريض (نقرة واحدة)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Lien Inscription */}
        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <Text style={{ fontSize: 13, color: '#64748B', fontFamily: 'Cairo_600SemiBold' }}>
            ليس لديك ملف طبي بعد؟
          </Text>
          <TouchableOpacity onPress={() => router.push('/register')} style={{ marginTop: 6 }}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: '#0284C7', fontFamily: 'Cairo_900Black' }}>
              إنشاء ملفي الطبي المواطني →
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
