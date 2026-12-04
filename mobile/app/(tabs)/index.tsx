import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiRequest, getAuthToken, getCurrentSession, setCurrentSession } from '../../services/api';

export default function HomeScreen() {
  const router = useRouter();
  const [medChecked, setMedChecked] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const session = getCurrentSession();
  const [userName, setUserName] = useState(
    session.user ? `${session.user.firstName} ${session.user.lastName}` : 'Ahmed Benali'
  );
  const [initials, setInitials] = useState(
    session.user
      ? `${session.user.firstName?.[0] || 'A'}${session.user.lastName?.[0] || 'B'}`.toUpperCase()
      : 'AB'
  );
  const [nextAppt, setNextAppt] = useState<any>({
    doctorName: 'Dr. Lyes Benmoussa',
    specialty: 'Cardiologue / طبيب أمراض القلب',
    location: 'Hydra, Alger',
    day: 'MER 27',
    time: '10:00 AM',
    status: 'CONFIRMED',
  });
  const [adherenceGrid, setAdherenceGrid] = useState<boolean[]>([true, true, true, false, true, true]);

  const loadDashboard = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const [meData, appts] = await Promise.all([
        apiRequest({ method: 'GET', url: '/patients/me' }).catch(() => null),
        apiRequest({ method: 'GET', url: '/appointments/my-as-patient' }).catch(() => null),
      ]);

      if (meData?.user) {
        setUserName(`${meData.user.firstName} ${meData.user.lastName}`);
        setInitials(
          `${meData.user.firstName?.[0] || 'S'}${meData.user.lastName?.[0] || 'P'}`.toUpperCase()
        );
        setCurrentSession(meData.user, meData);
      }

      if (Array.isArray(appts) && appts.length > 0) {
        const upcoming = appts.find((a: any) => a.status !== 'CANCELLED') || appts[0];
        const dt = upcoming.appointmentDate ? new Date(upcoming.appointmentDate) : new Date();
        const docUser = upcoming.doctor?.user;
        setNextAppt({
          doctorName: docUser
            ? `Dr. ${docUser.firstName} ${docUser.lastName}`
            : 'Dr. Lyes Benmoussa',
          specialty: upcoming.doctor?.specialty || 'Consultation Spécialisée',
          location: upcoming.doctor?.wilaya || 'Sétif',
          day: dt.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit' }).toUpperCase(),
          time: dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          status: upcoming.status || 'CONFIRMED',
        });
      }
    } catch {
      // Keep fallback data seamlessly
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

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        className="px-4 py-3"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header : Avatar, Saha Bienvenue, Cloche */}
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center gap-3">
            <View className="w-11 h-11 rounded-full bg-sky-100 items-center justify-center border border-sky-200">
              <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-sky-700 font-black text-sm">{initials}</Text>
            </View>
            <View>
              <Text style={{ fontFamily: 'Cairo_600SemiBold' }} className="text-[11px] text-slate-400 font-medium">مرحبا بك / Bienvenue</Text>
              <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-base font-black text-slate-900 leading-tight">{userName}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 items-center justify-center relative shadow-xs"
          >
            <Text className="text-base">🔔</Text>
            <View className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 border border-white" />
          </TouchableOpacity>
        </View>

        {/* Rappel Important (Bannière Rose Doux) */}
        <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-4 flex-row items-start gap-2.5">
          <Text className="text-rose-500 text-base mt-0.5">⚠️</Text>
          <View className="flex-1">
            <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-xs font-black text-rose-700">تذكير هام / Rappel Important</Text>
            <Text className="text-[11px] text-rose-600 font-medium leading-relaxed mt-0.5">
              Pensez à renouveler votre ordonnance de Cardiologie avant le 30 mai.
            </Text>
          </View>
        </View>

        {/* KPIs Vitaux (2 Colonnes : Tension & Glycémie) */}
        <View className="flex-row gap-3 mb-4">
          {/* Tension Artérielle */}
          <View className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <View className="flex-row items-center gap-1.5 mb-1">
              <Text className="text-rose-500 text-xs">❤️</Text>
              <Text className="text-[11px] font-bold text-rose-500">Tension Artérielle</Text>
            </View>
            <Text className="text-xl font-black text-slate-900">12 / 8</Text>
            <View className="bg-emerald-50 self-start px-2 py-0.5 rounded-md mt-1.5">
              <Text className="text-[10px] font-bold text-emerald-600">Stable</Text>
            </View>
          </View>

          {/* Glycémie à jeun */}
          <View className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <View className="flex-row items-center gap-1.5 mb-1">
              <Text className="text-sky-500 text-xs">💧</Text>
              <Text className="text-[11px] font-bold text-sky-500">Glycémie à jeun</Text>
            </View>
            <Text className="text-xl font-black text-slate-900">
              0.98 <Text className="text-xs font-bold text-slate-400">g/L</Text>
            </Text>
            <View className="bg-emerald-50 self-start px-2 py-0.5 rounded-md mt-1.5">
              <Text className="text-[10px] font-bold text-emerald-600">Normal</Text>
            </View>
          </View>
        </View>

        {/* Boutons d'Action Urgence SOS + البطاقة الصحية 3D (مثل بطاقة الطالب في بروغرس) */}
        <View className="flex-row gap-2.5 mb-4">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/chifa-card')}
            className="flex-1 bg-slate-900 rounded-2xl p-3.5 flex-row items-center justify-center gap-2 shadow-xs"
          >
            <Text className="text-lg">💳</Text>
            <Text style={{ fontFamily: 'Cairo_700Bold' }} className="text-white text-xs font-bold">
              بطاقة الطوارئ 3D
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/emergency-sos')}
            className="flex-1 bg-rose-600 rounded-2xl p-3.5 flex-row items-center justify-center gap-2 shadow-xs"
          >
            <Text className="text-lg">🚨</Text>
            <Text style={{ fontFamily: 'Cairo_700Bold' }} className="text-white text-xs font-bold">
              طوارئ SOS
            </Text>
          </TouchableOpacity>
        </View>

        {/* Radar des Pharmacies de Garde (صيدليات الحراسة) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/pharmacies-radar')}
          style={{
            backgroundColor: '#059669',
            borderRadius: 18,
            padding: 14,
            marginBottom: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            shadowColor: '#059669',
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 22 }}>🏥</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>
                Radar des Pharmacies de Garde
              </Text>
              <Text style={{ fontSize: 11, color: '#D1FAE5', fontWeight: '600', marginTop: 2 }}>
                🌙 24h/24 • صيدليات الحراسة ومخزون الأدوية
              </Text>
            </View>
          </View>
          <View
            style={{
              backgroundColor: 'rgba(255,255,255,0.25)',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>Explorer →</Text>
          </View>
        </TouchableOpacity>

        {/* Prochain Rendez-vous / الموعد المقبل */}
        <View className="mb-4">
          <Text className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
            الموعد المقبل / Prochain Rendez-vous
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/(tabs)/appointments')}
            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex-row justify-between items-center"
          >
            <View className="flex-1 pr-2">
              <Text className="text-xs font-black text-slate-900">{nextAppt.doctorName}</Text>
              <Text className="text-[11px] text-sky-600 font-bold mt-0.5">{nextAppt.specialty}</Text>
              <View className="flex-row items-center gap-2 mt-1">
                <Text className="text-[10px] text-slate-400">📍 {nextAppt.location}</Text>
                <View
                  className={`px-2 py-0.5 rounded-full ${
                    nextAppt.status === 'COMPLETED'
                      ? 'bg-emerald-100'
                      : nextAppt.status === 'IN_PROGRESS'
                        ? 'bg-amber-100'
                        : 'bg-rose-100'
                  }`}
                >
                  <Text
                    style={{ fontFamily: 'Cairo_700Bold' }}
                    className={`text-[9px] font-bold ${
                      nextAppt.status === 'COMPLETED'
                        ? 'text-emerald-700'
                        : nextAppt.status === 'IN_PROGRESS'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                    }`}
                  >
                    {nextAppt.status === 'COMPLETED'
                      ? '🟢 انتهى'
                      : nextAppt.status === 'IN_PROGRESS'
                        ? '🟡 في الداخل عند الطبيب'
                        : '🔴 قيد الانتظار'}
                  </Text>
                </View>
              </View>
            </View>
            <View className="bg-sky-50 border border-sky-100 rounded-xl px-3 py-2 items-center">
              <Text className="text-xs font-black text-sky-800 uppercase">{nextAppt.day}</Text>
              <Text className="text-[10px] font-bold text-sky-600">{nextAppt.time}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Rappels de Médicaments / الأدوية اليومية */}
        <View className="mb-6">
          <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
            الأدوية اليومية / Rappels de Médicaments
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setMedChecked(!medChecked)}
            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex-row items-center gap-3"
          >
            <View
              className={`w-6 h-6 rounded-md items-center justify-center ${
                medChecked ? 'bg-emerald-500' : 'border border-slate-300'
              }`}
            >
              {medChecked && <Text className="text-white text-xs font-black">✓</Text>}
            </View>
            <View className="flex-1">
              <Text
                className={`text-xs font-bold ${
                  medChecked ? 'line-through text-slate-400' : 'text-slate-900'
                }`}
              >
                Co-Aprovel 150mg
              </Text>
              <Text className="text-[10px] text-slate-400 mt-0.5">
                08:00 AM — Pour l'hypertension (Tension)
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        {/* ربط ذكي لصحتك (Assistant IA Santé - Screen 10) */}
        <View className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 mb-4">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-xs font-black text-indigo-900">
              🧬 ربط ذكي لصحتك (IA)
            </Text>
            <View className="bg-white px-2 py-0.5 rounded-md border border-indigo-200">
              <Text className="text-[9px] font-bold text-indigo-700">قانون 18-07</Text>
            </View>
          </View>
          <Text style={{ fontFamily: 'Cairo_600SemiBold' }} className="text-[11px] text-indigo-800 leading-relaxed">
            ضغط الدم مستقر (12/8) ونسبة الالتزام بالدواء {Math.round((adherenceGrid.filter(Boolean).length / adherenceGrid.length) * 100)}%. ننصحك بشرب 1.5 لتر ماء وتجنب الأدوية المحتوية على البنسلين.
          </Text>
        </View>

        {/* جدول الالتزام بالأدوية (صباح / مساء) + نسبة الالتزام */}
        <View className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs mb-24">
          <View className="flex-row justify-between items-center mb-2">
            <Text style={{ fontFamily: 'Cairo_700Bold' }} className="text-xs font-bold text-slate-900">
              💊 جدول الالتزام: Antibiotique (صباح / مساء)
            </Text>
            <View className="bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              <Text style={{ fontFamily: 'Cairo_900Black' }} className="text-[10px] font-black text-emerald-700">
                الالتزام {Math.round((adherenceGrid.filter(Boolean).length / adherenceGrid.length) * 100)}%
              </Text>
            </View>
          </View>
          <View className="flex-row justify-between gap-1.5">
            {adherenceGrid.map((done, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() =>
                  setAdherenceGrid((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                }
                className={`flex-1 py-2 rounded-xl items-center border ${
                  done ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
                }`}
              >
                <Text className="text-[10px] font-bold text-slate-500">{idx + 1}</Text>
                <Text className={`text-xs font-black mt-0.5 ${done ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {done ? '✓' : '✗'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Button (+) — above Android nav bar */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push('/(tabs)/medical-record')}
        style={{
          position: 'absolute',
          right: 20,
          bottom: 90,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: '#F43F5E',
          alignItems: 'center',
          justifyContent: 'center',
          elevation: 12,
          zIndex: 9999,
          shadowColor: '#F43F5E',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginBottom: 2, fontFamily: 'Cairo_900Black' }}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
