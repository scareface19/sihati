import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DoctorsAppointmentScreen() {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState<'ALL' | 'Cardiologue' | 'Endocrinologue' | 'Généraliste'>('ALL');
  const [wilaya, setWilaya] = useState('ALL');

  // Booking modal state (Screens 9 & 10 PDF)
  const [bookingDoctor, setBookingDoctor] = useState<any | null>(null);
  const [selectedDay, setSelectedDay] = useState('DIM 29');
  const [selectedTime, setSelectedTime] = useState('09:00');

  const days = [
    { day: 'SAM', num: '28' },
    { day: 'DIM', num: '29' },
    { day: 'LUN', num: '30' },
    { day: 'MAR', num: '1' },
    { day: 'MER', num: '2' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        {/* Titre (Screen 8 PDF) */}
        <View className="mb-3">
          <Text className="text-xl font-black text-slate-900">Recherche Docteur</Text>
          <Text className="text-xs text-slate-400">Trouver un médecin ou cabinet en Algérie</Text>
        </View>

        {/* Input Recherche */}
        <View className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 mb-3 flex-row items-center gap-2">
          <Text className="text-slate-400">🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher nom, cabinet..."
            className="flex-1 text-xs text-slate-800"
          />
        </View>

        {/* Filtres spécialité */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 mb-3">
          {(['ALL', 'Cardiologue', 'Endocrinologue', 'Généraliste'] as const).map((spec) => (
            <TouchableOpacity
              key={spec}
              onPress={() => setSpecialty(spec)}
              className={`px-3 py-1.5 rounded-xl mr-2 ${
                specialty === spec
                  ? 'bg-sky-500'
                  : 'bg-white border border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  specialty === spec ? 'text-white' : 'text-slate-600'
                }`}
              >
                {spec === 'ALL' ? 'Tous / الكل' : spec}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Liste des Médecins */}
        <View className="space-y-3 mb-6">
          {/* 1. Dr. Lyes Benmoussa */}
          {(specialty === 'ALL' || specialty === 'Cardiologue') && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                setBookingDoctor({
                  name: 'Dr. Lyes Benmoussa',
                  specialty: 'Cardiologue',
                  location: 'Hydra, Alger',
                  fee: '3000 DA',
                  avatar: 'LB',
                })
              }
              className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex-row justify-between items-center mb-3"
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="w-12 h-12 rounded-2xl bg-sky-500 items-center justify-center">
                  <Text className="text-white font-bold text-sm">LB</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</Text>
                  <Text className="text-[11px] text-sky-600 font-bold mt-0.5">Cardiologue / طبيب أمراض القلب</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">📍 Hydra, Alger</Text>
                  <Text className="text-[10px] text-amber-500 font-bold mt-1">★ 4.9 (128)</Text>
                </View>
              </View>
              <Text className="text-xs font-black text-emerald-600">3000 DA</Text>
            </TouchableOpacity>
          )}

          {/* 2. Dr. Amel Belhadj */}
          {(specialty === 'ALL' || specialty === 'Endocrinologue') && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                setBookingDoctor({
                  name: 'Dr. Amel Belhadj',
                  specialty: 'Endocrinologue',
                  location: 'Sidi Mabrouk, Constantine',
                  fee: '2500 DA',
                  avatar: 'AB',
                })
              }
              className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex-row justify-between items-center mb-3"
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="w-12 h-12 rounded-2xl bg-purple-500 items-center justify-center">
                  <Text className="text-white font-bold text-sm">AB</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-black text-slate-900">Dr. Amel Belhadj</Text>
                  <Text className="text-[11px] text-purple-600 font-bold mt-0.5">Endocrinologue / طبيبة غدد صماء وسكري</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">📍 Sidi Mabrouk, Constantine</Text>
                  <Text className="text-[10px] text-amber-500 font-bold mt-1">★ 4.8 (94)</Text>
                </View>
              </View>
              <Text className="text-xs font-black text-emerald-600">2500 DA</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* BOTTOM SHEET / MODAL PRISE DE RDV (Screens 9 & 10 PDF) */}
      <Modal
        visible={!!bookingDoctor}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setBookingDoctor(null)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl p-5">
            {/* Header Praticien */}
            <View className="flex-row justify-between items-center pb-3 border-b border-slate-100 mb-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl bg-sky-500 items-center justify-center">
                  <Text className="text-white font-bold text-xs">{bookingDoctor?.avatar}</Text>
                </View>
                <View>
                  <Text className="text-xs font-black text-slate-900">{bookingDoctor?.name}</Text>
                  <Text className="text-[11px] text-sky-600 font-bold">{bookingDoctor?.specialty}</Text>
                  <Text className="text-xs font-black text-emerald-600">{bookingDoctor?.fee}</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setBookingDoctor(null)}
                className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
              >
                <Text className="text-slate-500 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            {/* 1. CHOISIR LE JOUR */}
            <Text className="text-xs font-bold text-slate-700 mb-2">
              1. CHOISIR LE JOUR / اختر اليوم
            </Text>
            <View className="flex-row justify-between gap-1 mb-4">
              {days.map((d) => {
                const key = `${d.day} ${d.num}`;
                const isSelected = selectedDay === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setSelectedDay(key)}
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      isSelected
                        ? 'bg-sky-500 border-sky-500'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-bold ${
                        isSelected ? 'text-white' : 'text-slate-600'
                      }`}
                    >
                      {d.day}
                    </Text>
                    <Text
                      className={`text-xs font-black mt-0.5 ${
                        isSelected ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {d.num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 2. CHOISIR L'HEURE */}
            <Text className="text-xs font-bold text-slate-700 mb-2">
              2. CHOISIR L'HEURE / اختر التوقيت
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {/* 09:00 */}
              <TouchableOpacity
                onPress={() => setSelectedTime('09:00')}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  selectedTime === '09:00'
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedTime === '09:00' ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  09:00
                </Text>
              </TouchableOpacity>

              {/* 10:30 (Plein) */}
              <View className="flex-1 py-2.5 rounded-xl items-center bg-slate-100 border border-slate-200 opacity-60">
                <Text className="text-xs font-bold text-slate-400">10:30 (Plein)</Text>
              </View>

              {/* 14:00 */}
              <TouchableOpacity
                onPress={() => setSelectedTime('14:00')}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  selectedTime === '14:00'
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedTime === '14:00' ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  14:00
                </Text>
              </TouchableOpacity>

              {/* 15:30 (Plein) */}
              <View className="flex-1 py-2.5 rounded-xl items-center bg-slate-100 border border-slate-200 opacity-60">
                <Text className="text-xs font-bold text-slate-400">15:30 (Plein)</Text>
              </View>
            </View>

            {/* Bouton Demander le Rendez-vous */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                const doc = bookingDoctor?.name;
                setBookingDoctor(null);
                Alert.alert(
                  'Rendez-vous Confirmé',
                  `Votre demande de rendez-vous avec ${doc} pour le ${selectedDay} à ${selectedTime} a été transmise au cabinet.`
                );
              }}
              className="w-full py-3.5 bg-sky-500 rounded-xl items-center mt-2"
            >
              <Text className="text-white font-bold text-xs">Demander le Rendez-vous</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
