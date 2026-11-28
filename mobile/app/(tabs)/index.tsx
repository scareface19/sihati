import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const [medChecked, setMedChecked] = useState(true);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        {/* Header : Avatar AB, Saha Ahmed Benali, Cloche */}
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center gap-3">
            <View className="w-11 h-11 rounded-full bg-sky-100 items-center justify-center border border-sky-200">
              <Text className="text-sky-700 font-black text-sm">AB</Text>
            </View>
            <View>
              <Text className="text-[11px] text-slate-400 font-medium">Saha, Bienvenue / مرحبا</Text>
              <Text className="text-base font-black text-slate-900 leading-tight">Ahmed Benali</Text>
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
            <Text className="text-xs font-black text-rose-700">Rappel Important</Text>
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

        {/* Radar des Pharmacies de Garde (صيدليات الحراسة) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/pharmacies-radar')}
          style={{ backgroundColor: '#059669', borderRadius: 18, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22 }}>🏥</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>Radar des Pharmacies de Garde</Text>
              <Text style={{ fontSize: 11, color: '#D1FAE5', fontWeight: '600', marginTop: 2 }}>
                🌙 24h/24 • صيدليات الحراسة ومخزون الأدوية
              </Text>
            </View>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>Explorer →</Text>
          </View>
        </TouchableOpacity>

        {/* Prochain Rendez-vous / الموعد المقبل */}
        <View className="mb-4">
          <Text className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
            Prochain Rendez-vous / الموعد المقبل
          </Text>
          <View className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex-row justify-between items-center">
            <View className="flex-1 pr-2">
              <Text className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</Text>
              <Text className="text-[11px] text-sky-600 font-bold mt-0.5">Cardiologue / طبيب أمراض القلب</Text>
              <Text className="text-[10px] text-slate-400 mt-1">📍 Hydra, Alger</Text>
            </View>
            <View className="bg-sky-50 border border-sky-100 rounded-xl px-3 py-2 items-center">
              <Text className="text-xs font-black text-sky-800 uppercase">MER 27</Text>
              <Text className="text-[10px] font-bold text-sky-600">10:00 AM</Text>
            </View>
          </View>
        </View>

        {/* Radar des Pharmacies de Garde (صيدليات الحراسة) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/pharmacies-radar')}
          style={{ backgroundColor: '#059669', borderRadius: 18, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#059669', shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22 }}>🏥</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>Radar des Pharmacies de Garde</Text>
              <Text style={{ fontSize: 11, color: '#D1FAE5', fontWeight: '600', marginTop: 2 }}>
                🌙 24h/24 • صيدليات الحراسة ومخزون الأدوية
              </Text>
            </View>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>Explorer →</Text>
          </View>
        </TouchableOpacity>

        {/* Rappels de Médicaments / الأدوية اليومية */}
        <View className="mb-6">
          <Text className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
            Rappels de Médicaments / الأدوية اليومية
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
      </ScrollView>

      {/* Floating Action Button (+) en rose/rouge */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push('/medical-record')}
        className="absolute right-5 bottom-5 w-13 h-13 rounded-full bg-rose-500 items-center justify-center shadow-lg shadow-rose-300"
      >
        <Text className="text-white text-2xl font-black mb-0.5">+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
