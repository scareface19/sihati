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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../../services/api';

export default function HomeScreen() {
  const router = useRouter();
  const session = getCurrentSession();

  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<any>(session.profile || null);
  const [user, setUser] = useState<any>(session.user || null);
  const [consents, setConsents] = useState<any[]>([]);
  const [nextAppt, setNextAppt] = useState<any>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {/* Reayati Institutional Emerald Header */}
        <View
          style={{
            backgroundColor: '#064E3B',
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 28,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image
                source={require('../../assets/reayati-icon.png')}
                style={{ width: 42, height: 42 }}
                resizeMode="contain"
              />
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>Reayati</Text>
                  <Text style={{ color: '#6EE7B7', fontSize: 15, fontWeight: '800', fontFamily: 'Cairo_700Bold' }}>
                    رعايتي
                  </Text>
                </View>
                <Text style={{ color: '#A7F3D0', fontSize: 11, fontWeight: '600' }}>
                  الملف الطبي الرقمي • قانون 18-07
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/emergency-sos')}
              style={{
                backgroundColor: '#DC2626',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>🆘 طوارئ 14</Text>
            </TouchableOpacity>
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
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View>
              <Text style={{ color: '#A7F3D0', fontSize: 11, fontWeight: '700' }}>مرحباً بك • Bienvenue</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 2 }}>{fullName}</Text>
              <Text style={{ color: '#D1FAE5', fontSize: 11, fontFamily: 'monospace', marginTop: 3 }}>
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
              <Text style={{ fontSize: 10, color: '#065F46', fontWeight: '700' }}>الفصيلة</Text>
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
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#064E3B' }}>
                🔐 رمز الموافقة للطبيب (OTP)
              </Text>
              <TouchableOpacity onPress={onRefresh}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>تحديث ↻</Text>
              </TouchableOpacity>
            </View>

            {pendingConsent ? (
              <View>
                <Text style={{ fontSize: 12, color: '#334155', marginBottom: 12 }}>
                  طلب الطبيب الاطلاع على ملفك الطبي لمدة ساعتين. أعطه هذا الرمز أو أكّد مباشرة:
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
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                      ✓ تأكيد ومنح الإذن (ساعتان / 2h)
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
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#065F46' }}>
                  ✓ الوصول مفعّل حالياً للطبيب (صالح لمدة ساعتين)
                </Text>
                <Text style={{ fontSize: 11, color: '#047857', marginTop: 4 }}>
                  ينتهي في: {new Date(grantedConsent.expiresAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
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
                  <Text style={{ color: '#B91C1C', fontSize: 12, fontWeight: '800' }}>
                    إلغاء صلاحية الوصول / Révoquer
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ backgroundColor: '#F8FAFC', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 12, color: '#475569', textAlign: 'center' }}>
                  ملفك الطبي محمي بالكامل. عندما يطلب الطبيب فتح ملفك، سيظهر رمز OTP هنا فوراً.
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
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A' }}>
                📅 موعدك الطبي القادم
              </Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/appointments')}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#059669' }}>كل المواعيد ←</Text>
              </TouchableOpacity>
            </View>

            {nextAppt ? (
              <View style={{ backgroundColor: '#F8FAFC', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A' }}>
                  Dr. {nextAppt.doctor?.user?.firstName || ''} {nextAppt.doctor?.user?.lastName || ''}
                </Text>
                <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700', marginTop: 2 }}>
                  {nextAppt.doctor?.specialty || 'طب عام'}
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>
                  🕒 {new Date(nextAppt.appointmentDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} • {nextAppt.status}
                </Text>
              </View>
            ) : (
              <Text style={{ fontSize: 12, color: '#64748B' }}>
                لا توجد مواعيد قادمة حالياً.
              </Text>
            )}
          </View>

          {/* Quick Actions Grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {[
              { title: 'ملفي الطبي', sub: 'المؤشرات والتحاليل', icon: '📂', route: '/(tabs)/medical-record' },
              { title: 'الوصفات الطبية', sub: 'الأدوية الموصوفة', icon: '💊', route: '/(tabs)/medications' },
              { title: 'بطاقة الشفاء', sub: 'QR الطوارئ 3D', icon: '🪪', route: '/chifa-card' },
              { title: 'حسابي', sub: 'تعديل الملف الشخصي', icon: '👤', route: '/(tabs)/more' },
            ].map((tile) => (
              <TouchableOpacity
                key={tile.route}
                onPress={() => router.push(tile.route as any)}
                style={{
                  width: '48%',
                  backgroundColor: '#FFFFFF',
                  padding: 16,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                }}
              >
                <Text style={{ fontSize: 24, marginBottom: 6 }}>{tile.icon}</Text>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>{tile.title}</Text>
                <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{tile.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
