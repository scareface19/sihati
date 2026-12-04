import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest, getAuthToken } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const APPTS_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    myAppts: string;
    searchPlaceholder: string;
    all: string;
    confirmed: string;
    cancelled: string;
    done: string;
    inProgress: string;
    pending: string;
  }
> = {
  ar: {
    title: 'الأطباء والمواعيد',
    subtitle: 'تابع مواعيدك أو احجز موعداً جديداً',
    myAppts: 'جميع مواعيدي الطبية',
    searchPlaceholder: 'ابحث بالاسم، التخصص، الولاية...',
    all: 'الكل',
    confirmed: '✅ مؤكد',
    cancelled: '❌ ملغى',
    done: '🟢 مكتمل',
    inProgress: '🟡 في العيادة',
    pending: '⏳ قيد الانتظار',
  },
  fr: {
    title: 'Médecins & Rendez-vous',
    subtitle: 'Suivez tous vos RDV ou prenez un nouveau rendez-vous',
    myAppts: 'Tous mes Rendez-vous',
    searchPlaceholder: 'Rechercher nom, cabinet, wilaya...',
    all: 'Tous',
    confirmed: '✅ Validé',
    cancelled: '❌ Annulé',
    done: '🟢 Terminé',
    inProgress: '🟡 En cours',
    pending: '⏳ En attente',
  },
  en: {
    title: 'Doctors & Appointments',
    subtitle: 'Track all appointments or book a new one',
    myAppts: 'All My Appointments',
    searchPlaceholder: 'Search name, clinic, wilaya...',
    all: 'All',
    confirmed: '✅ Confirmed',
    cancelled: '❌ Cancelled',
    done: '🟢 Completed',
    inProgress: '🟡 In Progress',
    pending: '⏳ Pending',
  },
};

const FALLBACK_DOCTORS = [
  {
    id: 1,
    name: 'Dr. Lyes Benmoussa',
    specialty: 'Cardiologue',
    specialtyAr: 'طبيب أمراض القلب',
    location: 'Hydra, Alger',
    fee: '3000 DA',
    avatar: 'LB',
    rating: '4.9 (128)',
  },
  {
    id: 2,
    name: 'Dr. Amel Belhadj',
    specialty: 'Endocrinologue',
    specialtyAr: 'طبيبة غدد صماء وسكري',
    location: 'Sidi Mabrouk, Constantine',
    fee: '2500 DA',
    avatar: 'AB',
    rating: '4.8 (94)',
  },
  {
    id: 3,
    name: 'Dr. Mohamed Ali',
    specialty: 'Généraliste',
    specialtyAr: 'طبيب عام',
    location: 'Centre Ville, Sétif',
    fee: '2000 DA',
    avatar: 'MA',
    rating: '4.9 (210)',
  },
];

export default function DoctorsAppointmentScreen() {
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const apptsCopy = APPTS_COPY[lang];
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState<'ALL' | 'Cardiologue' | 'Endocrinologue' | 'Généraliste'>('ALL');
  const [doctors, setDoctors] = useState<any[]>(FALLBACK_DOCTORS);
  const [myAppointments, setMyAppointments] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Booking modal state (Screens 9 & 10 PDF)
  const [bookingDoctor, setBookingDoctor] = useState<any | null>(null);
  const [selectedDay, setSelectedDay] = useState('DIM 29');
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [bookingLoading, setBookingLoading] = useState(false);

  const days = [
    { day: 'SAM', dayAr: 'السبت', num: '28', offset: 1 },
    { day: 'DIM', dayAr: 'الأحد', num: '29', offset: 2 },
    { day: 'LUN', dayAr: 'الإثنين', num: '30', offset: 3 },
    { day: 'MAR', dayAr: 'الثلاثاء', num: '1', offset: 4 },
    { day: 'MER', dayAr: 'الأربعاء', num: '2', offset: 5 },
  ];

  const specLabel = (s: string) => {
    if (s === 'ALL') return apptsCopy.all;
    if (lang === 'ar') {
      if (s === 'Cardiologue') return 'طب القلب';
      if (s === 'Endocrinologue') return 'الغدد الصماء';
      if (s === 'Généraliste') return 'طب عام';
    }
    return s;
  };

  const loadData = useCallback(async () => {
    try {
      const docsRes = await apiRequest({ method: 'GET', url: '/doctors/search' }).catch(() => null);
      if (Array.isArray(docsRes) && docsRes.length > 0) {
        const mapped = docsRes.map((d: any) => {
          const u = d.user || {};
          const fullName = `Dr. ${u.firstName || ''} ${u.lastName || ''}`.trim();
          const initials = `${u.firstName?.[0] || 'D'}${u.lastName?.[0] || 'R'}`.toUpperCase();
          return {
            id: d.id,
            name: fullName || `Dr. #${d.id}`,
            specialty: d.specialty || 'Généraliste',
            specialtyAr: d.specialty || 'طبيب',
            location: `${d.commune || ''}, ${d.wilaya || 'Sétif'}`.replace(/^,\s*/, ''),
            fee: `${d.consultationFee || 2500} DA`,
            avatar: initials,
            rating: '4.9 (85)',
          };
        });
        // Merge without duplicate IDs
        const combined = [...mapped];
        FALLBACK_DOCTORS.forEach((f) => {
          if (!combined.some((c) => c.name === f.name)) {
            combined.push(f);
          }
        });
        setDoctors(combined);
      }

      if (getAuthToken()) {
        const appts = await apiRequest({ method: 'GET', url: '/appointments/my-as-patient' }).catch(() => []);
        if (Array.isArray(appts)) {
          setMyAppointments(appts);
        }
      }
    } catch {
      // Keep fallback data
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleConfirmBooking = async () => {
    if (!bookingDoctor) return;
    setBookingLoading(true);
    const docName = bookingDoctor.name;
    try {
      const dayObj = days.find((d) => `${d.day} ${d.num}` === selectedDay) || days[1];
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayObj.offset);
      const [hh, mm] = selectedTime.split(':').map(Number);
      targetDate.setHours(hh || 9, mm || 0, 0, 0);

      if (getAuthToken()) {
        await apiRequest({
          method: 'POST',
          url: '/appointments',
          data: {
            doctorId: bookingDoctor.id,
            appointmentDate: targetDate.toISOString(),
            reason: `Consultation ${bookingDoctor.specialty} via Mobile`,
          },
        });
        await loadData();
      } else {
        setMyAppointments((prev) => [
          {
            id: Date.now(),
            doctor: { user: { firstName: docName.replace('Dr. ', ''), lastName: '' }, specialty: bookingDoctor.specialty },
            appointmentDate: targetDate.toISOString(),
            status: 'PENDING',
          },
          ...prev,
        ]);
      }

      setBookingDoctor(null);
      Alert.alert(
        lang === 'ar' ? 'تم تأكيد الموعد ✓' : lang === 'en' ? 'Appointment Confirmed ✓' : 'Rendez-vous Confirmé ✓',
        lang === 'ar'
          ? `تم تسجيل طلب موعدك مع ${docName} ليوم ${selectedDay} على الساعة ${selectedTime}.`
          : lang === 'en'
            ? `Your appointment request with ${docName} for ${selectedDay} at ${selectedTime} has been saved.`
            : `Votre demande de rendez-vous avec ${docName} pour le ${selectedDay} à ${selectedTime} a été enregistrée.`
      );
    } catch (err: any) {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        err.response?.data?.message ||
          (lang === 'ar' ? 'تعذر تأكيد الموعد.' : 'Impossible de confirmer le rendez-vous.')
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const filteredDoctors = doctors.filter((d) => {
    const matchSpec =
      specialty === 'ALL' || (d.specialty || '').toLowerCase().includes(specialty.toLowerCase());
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (d.name || '').toLowerCase().includes(q) ||
      (d.location || '').toLowerCase().includes(q) ||
      (d.specialty || '').toLowerCase().includes(q);
    return matchSpec && matchSearch;
  });

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        className="px-4 py-3"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Titre */}
        <View className="mb-3" style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
          <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xl font-black text-slate-900">
            {apptsCopy.title}
          </Text>
          <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-xs text-slate-400">
            {apptsCopy.subtitle}
          </Text>
        </View>

        {/* Mes Rendez-vous enregistrés (Tous) */}
        {myAppointments.length > 0 && (
          <View className="mb-4">
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
              {apptsCopy.myAppts} ({myAppointments.length})
            </Text>
            {myAppointments.map((appt: any) => {
              const dt = new Date(appt.appointmentDate);
              const dName = appt.doctor?.user
                ? `Dr. ${appt.doctor.user.firstName} ${appt.doctor.user.lastName}`
                : 'Reayati';
              return (
                <View
                  key={`appt-${appt.id}`}
                  style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
                  className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 mb-2 items-center justify-between"
                >
                  <View className="flex-1 px-2" style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-emerald-950">{dName}</Text>
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-[10px] text-emerald-700 mt-0.5">
                      📅 {dt.toLocaleDateString('fr-FR')} • {dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <View
                    className={`px-2.5 py-1 rounded-lg border ${
                      appt.status === 'COMPLETED' || appt.status === 'CONFIRMED'
                        ? 'bg-emerald-100 border-emerald-300'
                        : appt.status === 'IN_PROGRESS'
                          ? 'bg-amber-50 border-amber-200'
                          : appt.status === 'CANCELLED'
                            ? 'bg-rose-50 border-rose-200'
                            : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <Text
                      style={fontBold ? { fontFamily: fontBold } : undefined}
                      className={`text-[10px] font-bold ${
                        appt.status === 'COMPLETED' || appt.status === 'CONFIRMED'
                          ? 'text-emerald-800'
                          : appt.status === 'IN_PROGRESS'
                            ? 'text-amber-700'
                            : appt.status === 'CANCELLED'
                              ? 'text-rose-700'
                              : 'text-slate-700'
                      }`}
                    >
                      {appt.status === 'COMPLETED'
                        ? apptsCopy.done
                        : appt.status === 'CONFIRMED'
                          ? apptsCopy.confirmed
                          : appt.status === 'IN_PROGRESS'
                            ? apptsCopy.inProgress
                            : appt.status === 'CANCELLED'
                              ? apptsCopy.cancelled
                              : apptsCopy.pending}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Input Recherche */}
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 mb-3 items-center gap-2">
          <Text className="text-slate-400">🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={apptsCopy.searchPlaceholder}
            style={{ textAlign: isRTL ? 'right' : 'left' }}
            className="flex-1 text-xs text-slate-800"
          />
        </View>

        {/* Filtres spécialité */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8 }}
          className="mb-3"
        >
          {(['ALL', 'Cardiologue', 'Endocrinologue', 'Généraliste'] as const).map((spec) => (
            <TouchableOpacity
              key={spec}
              onPress={() => setSpecialty(spec)}
              className={`px-3 py-1.5 rounded-xl ${
                specialty === spec ? 'bg-emerald-600' : 'bg-white border border-slate-200'
              }`}
            >
              <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-xs font-bold ${specialty === spec ? 'text-white' : 'text-slate-600'}`}>
                {specLabel(spec)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Liste des Médecins */}
        <View className="space-y-3 mb-6">
          {filteredDoctors.map((doc, idx) => (
            <TouchableOpacity
              key={`doc-${doc.id ?? 'x'}-${idx}`}
              activeOpacity={0.85}
              onPress={() => setBookingDoctor(doc)}
              style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
              className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs justify-between items-center mb-3"
            >
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="items-center gap-3 flex-1 px-1">
                <View className="w-12 h-12 rounded-2xl bg-emerald-600 items-center justify-center">
                  <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white font-bold text-sm">{doc.avatar}</Text>
                </View>
                <View className="flex-1" style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900">{doc.name}</Text>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-[11px] text-emerald-700 font-bold mt-0.5">
                    {lang === 'ar' ? (doc.specialtyAr || doc.specialty) : doc.specialty}
                  </Text>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-[10px] text-slate-400 mt-0.5">📍 {doc.location}</Text>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-[10px] text-amber-500 font-bold mt-1">★ {doc.rating}</Text>
                </View>
              </View>
              <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-xs font-black text-emerald-600">{doc.fee}</Text>
            </TouchableOpacity>
          ))}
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
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="justify-between items-center pb-3 border-b border-slate-100 mb-3">
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="items-center gap-3">
                <View className="w-10 h-10 rounded-xl bg-sky-500 items-center justify-center">
                  <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white font-bold text-xs">{bookingDoctor?.avatar}</Text>
                </View>
                <View style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900">{bookingDoctor?.name}</Text>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-[11px] text-sky-600 font-bold">
                    {lang === 'ar' ? (bookingDoctor?.specialtyAr || bookingDoctor?.specialty) : bookingDoctor?.specialty}
                  </Text>
                  <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-xs font-black text-emerald-600">{bookingDoctor?.fee}</Text>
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
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-xs font-bold text-slate-700 mb-2">
              {lang === 'ar' ? '1. اختر اليوم' : lang === 'en' ? '1. Choose Day' : '1. Choisir le jour'}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="justify-between gap-1 mb-4">
              {days.map((d) => {
                const key = `${d.day} ${d.num}`;
                const isSelected = selectedDay === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setSelectedDay(key)}
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      isSelected ? 'bg-sky-500 border-sky-500' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-[10px] font-bold ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                      {lang === 'ar' ? d.dayAr : d.day}
                    </Text>
                    <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className={`text-xs font-black mt-0.5 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                      {d.num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 2. CHOISIR L'HEURE */}
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-xs font-bold text-slate-700 mb-2">
              {lang === 'ar' ? '2. اختر التوقيت' : lang === 'en' ? '2. Choose Time' : "2. Choisir l'heure"}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="flex-wrap gap-2 mb-4">
              <TouchableOpacity
                onPress={() => setSelectedTime('09:00')}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  selectedTime === '09:00' ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-xs font-bold ${selectedTime === '09:00' ? 'text-white' : 'text-slate-700'}`}>
                  09:00
                </Text>
              </TouchableOpacity>

              <View className="flex-1 py-2.5 rounded-xl items-center bg-slate-100 border border-slate-200 opacity-60">
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-400">
                  {lang === 'ar' ? '10:30 (محجوز)' : '10:30 (Plein)'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setSelectedTime('14:00')}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  selectedTime === '14:00' ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-xs font-bold ${selectedTime === '14:00' ? 'text-white' : 'text-slate-700'}`}>
                  14:00
                </Text>
              </TouchableOpacity>

              <View className="flex-1 py-2.5 rounded-xl items-center bg-slate-100 border border-slate-200 opacity-60">
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-400">
                  {lang === 'ar' ? '15:30 (محجوز)' : '15:30 (Plein)'}
                </Text>
              </View>
            </View>

            {/* Bouton Demander le Rendez-vous */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleConfirmBooking}
              disabled={bookingLoading}
              className="w-full py-3.5 bg-sky-500 rounded-xl items-center mt-2"
            >
              {bookingLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white font-bold text-xs">
                  {lang === 'ar' ? 'تأكيد طلب الموعد' : lang === 'en' ? 'Request Appointment' : 'Demander le Rendez-vous'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
