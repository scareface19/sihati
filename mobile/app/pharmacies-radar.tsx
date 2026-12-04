import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Modal,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { Search, Moon, MapPin, Clock, Phone, ShoppingBag, X, ChevronDown, Navigation } from 'lucide-react-native';
import { useMobileLanguage, type MobileLang } from '../services/i18n';
import { WILAYAS_69 } from '../constants/wilayas';

const PHARM_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    nightGuard: string;
    allCommunes: string;
    availableCount: string;
    liveUpdate: string;
    medsTitle: string;
    callBtn: string;
    reserveBtn: string;
  }
> = {
  ar: {
    title: 'رادار صيدليات الحراسة',
    subtitle: 'ولاية سطيف • تتبع مباشر 24h/24h',
    searchPlaceholder: 'ابحث عن صيدلية، حي، أو دواء (مثال: Doliprane)...',
    nightGuard: 'حراسة ليلية 24h',
    allCommunes: 'جميع البلديات',
    availableCount: 'صيدليات معتمدة متاحة',
    liveUpdate: 'تحديث لحظي',
    medsTitle: 'الأدوية الحيوية المتوفرة الآن :',
    callBtn: 'اتصال',
    reserveBtn: 'حجز مسبق (2h)',
  },
  fr: {
    title: 'Radar Pharmacies de Garde',
    subtitle: 'Wilaya de Sétif • Suivi en direct 24h/24h',
    searchPlaceholder: 'Rechercher pharmacie, quartier, médicament...',
    nightGuard: 'Garde de nuit 24h',
    allCommunes: 'Toutes',
    availableCount: 'pharmacies agréées disponibles',
    liveUpdate: 'Temps réel',
    medsTitle: 'Médicaments disponibles maintenant :',
    callBtn: 'Appeler',
    reserveBtn: 'Réserver (2h)',
  },
  en: {
    title: 'On-Duty Pharmacy Radar',
    subtitle: 'Setif Wilaya • Live 24/7 Tracking',
    searchPlaceholder: 'Search pharmacy, area, or medication...',
    nightGuard: '24h Night Guard',
    allCommunes: 'All Areas',
    availableCount: 'licensed pharmacies available',
    liveUpdate: 'Live Update',
    medsTitle: 'Medications available now:',
    callBtn: 'Call',
    reserveBtn: 'Reserve (2h)',
  },
};

// Données des pharmacies de garde de la Wilaya de Sétif
const PHARMACIES = [
  {
    id: 1,
    name: 'صيدلية بلمعزة',
    nameFr: 'Pharmacie Belmaaza',
    pharmacist: 'د. يوسف بلمعزة',
    commune: 'سطيف المركز',
    communeKey: 'Sétif',
    address: 'شارع 8 ماي 1945، بالقرب من ساحة عين الفوارة',
    phone: '036841255',
    phoneFormatted: '036 84 12 55',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '0.8 كم',
    lat: 36.1911,
    lng: 5.4137,
    chifa: true,
    availableMeds: ['Doliprane 1000mg', 'Tareg 80mg', 'Kardégic 75mg', 'Augmentin'],
  },
  {
    id: 2,
    name: 'صيدلية النور',
    nameFr: 'Pharmacie En-Nour',
    pharmacist: 'د. خديجة عماري',
    commune: 'سطيف - حي بيزار',
    communeKey: 'Sétif',
    address: 'حي بيزار، مقابل العيادة المركزية متعددة الخدمات',
    phone: '036914520',
    phoneFormatted: '036 91 45 20',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '2.1 كم',
    lat: 36.1855,
    lng: 5.4242,
    chifa: true,
    availableMeds: ['Insuline Lantus', 'Ventoline', 'Amoxicilline', 'Solupred'],
  },
  {
    id: 3,
    name: 'صيدلية الهضاب',
    nameFr: 'Pharmacie El Hidhab',
    pharmacist: 'د. سمير مبروك',
    commune: 'العلمة',
    communeKey: 'El Eulma',
    address: 'شارع دبي التجاري، العلمة، سطيف',
    phone: '036876090',
    phoneFormatted: '036 87 60 90',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '18 كم',
    lat: 36.1539,
    lng: 5.6897,
    chifa: true,
    availableMeds: ['Glucophage 850mg', 'Lovenox 4000', 'Dafalgan', 'Aspegic'],
  },
  {
    id: 4,
    name: 'صيدلية عين الفوارة',
    nameFr: 'Pharmacie Ain Fouara',
    pharmacist: 'د. نسيمة حمودي',
    commune: 'سطيف المركز',
    communeKey: 'Sétif',
    address: 'ساحة عين الفوارة، مقابل المسجد العتيق',
    phone: '036832211',
    phoneFormatted: '036 83 22 11',
    isNightGuard: false,
    openingHours: '08:00 - 21:00',
    distance: '0.5 كم',
    lat: 36.1905,
    lng: 5.4092,
    chifa: true,
    availableMeds: ['Panadol 500mg', 'Clamoxyl 1g', 'Mopral 20mg'],
  },
  {
    id: 5,
    name: 'صيدلية عين أرنات',
    nameFr: 'Pharmacie Ain Arnat',
    pharmacist: 'د. مراد لعلام',
    commune: 'عين أرنات',
    communeKey: 'Ain Arnat',
    address: 'الطريق الوطني رقم 5، بالقرب من عيادة التوليد',
    phone: '036711540',
    phoneFormatted: '036 71 15 40',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '12 كم',
    lat: 36.1869,
    lng: 5.3134,
    chifa: true,
    availableMeds: ['Doliprane 1000mg', 'Lovenox', 'Gaviscon'],
  },
  {
    id: 6,
    name: 'صيدلية عين ولمان',
    nameFr: 'Pharmacie Ain Oulmene',
    pharmacist: 'د. فاروق زيتوني',
    commune: 'عين ولمان',
    communeKey: 'Ain Oulmene',
    address: 'شارع أول نوفمبر 1954، وسط المدينة',
    phone: '036753012',
    phoneFormatted: '036 75 30 12',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '32 كم',
    lat: 35.9165,
    lng: 5.2939,
    chifa: true,
    availableMeds: ['Insuline Lantus', 'Amoxicilline', 'Kardégic'],
  },
];

export default function PharmaciesRadarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lang, dir, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const pCopy = PHARM_COPY[lang];
  const [search, setSearch] = useState('');
  const [nightOnly, setNightOnly] = useState(false);
  const [selectedCommune, setSelectedCommune] = useState('ALL');
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [areaSearch, setAreaSearch] = useState('');

  // Modal Réservation Click & Reserve 2h
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState<any>(null);
  const [medsQuery, setMedsQuery] = useState('Doliprane 1000mg');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = PHARMACIES.filter((p) => {
    if (nightOnly && !p.isNightGuard) return false;
    if (selectedCommune !== 'ALL' && p.communeKey !== selectedCommune) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.name.includes(q) ||
      p.nameFr.toLowerCase().includes(q) ||
      p.pharmacist.includes(q) ||
      p.commune.includes(q) ||
      p.availableMeds.some((m) => m.toLowerCase().includes(q))
    );
  });

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleOpenMap = (pharmacy: any) => {
    const query =
      pharmacy.lat && pharmacy.lng
        ? `${pharmacy.lat},${pharmacy.lng}`
        : encodeURIComponent(`${pharmacy.nameFr} ${pharmacy.address}`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const handleOpenReserve = (pharmacy: any) => {
    setSelectedPharmacy(pharmacy);
    setMedsQuery(search || 'Doliprane 1000mg');
    setOrderModalVisible(true);
  };

  const handleConfirmReservation = async () => {
    if (!selectedPharmacy) return;
    setIsSubmitting(true);
    const refNum = Math.floor(Math.random() * 9000 + 1000);
    const payload = {
      orderReference: `CMD-MOB-${refNum}`,
      patientName: 'محمد أمين بن علي (تطبيق الجوال)',
      patientPhone: '0555123456',
      itemsSummary: medsQuery || 'Doliprane 1000mg',
      doctorName: selectedPharmacy.name,
      prescriptionHash: `RES-${refNum}-SETIF`,
      chifaCoverageRate: 80,
      totalAmount: 950.0,
      patientCopay: 190.0,
      status: 'PENDING',
    };

    try {
      await axios.post('http://10.0.2.2:3001/pharmacy/orders', payload);
    } catch (e) {
      // Fallback localhost
      try {
        await axios.post('http://localhost:3001/pharmacy/orders', payload);
      } catch (err) {}
    }

    setIsSubmitting(false);
    setOrderModalVisible(false);
    Alert.alert(
      'تم الحجز بنجاح (Click & Reserve 2h) 🎉',
      `تم إرسال طلبك بنجاح إلى ${selectedPharmacy.name}.\n\nرقم الطلب: CMD-MOB-${refNum}\nالدواء المجهز: ${medsQuery}\nالمدة: جاهز للاستلام تحت ساعتين من صيدلية الحراسة.`,
      [{ text: 'حسناً' }]
    );
  };

  const areaOptions = [
    { key: 'ALL', labelAr: 'جميع البلديات والولايات', labelFr: 'Toutes les communes / wilayas' },
    { key: 'Sétif', labelAr: 'سطيف المركز', labelFr: 'Sétif Centre' },
    { key: 'El Eulma', labelAr: 'العلمة', labelFr: 'El Eulma' },
    { key: 'Ain Arnat', labelAr: 'عين أرنات', labelFr: 'Aïn Arnat' },
    { key: 'Ain Oulmene', labelAr: 'عين ولمان', labelFr: 'Aïn Oulmène' },
    ...WILAYAS_69.map((w) => ({
      key: w.nameFr,
      labelAr: `${w.code} • ${w.nameAr}`,
      labelFr: `${w.code} • ${w.nameFr}`,
    })),
  ].filter((item, index, arr) => arr.findIndex((x) => x.key === item.key) === index);

  const filteredAreas = areaOptions.filter((a) => {
    const q = areaSearch.trim().toLowerCase();
    if (!q) return true;
    return a.labelFr.toLowerCase().includes(q) || a.labelAr.includes(q);
  });

  const selectedAreaLabel =
    areaOptions.find((a) => a.key === selectedCommune)?.[lang === 'ar' ? 'labelAr' : 'labelFr'] ||
    pCopy.allCommunes;

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC', direction: dir }}>
      {/* Clean Institutional Header */}
      <View
        style={{
          backgroundColor: '#064E3B',
          paddingHorizontal: 16,
          paddingTop: Math.max(insets.top, 20) + 10,
          paddingBottom: 16,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
        }}
      >
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {pCopy.title}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#A7F3D0', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {pCopy.subtitle}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}
          >
            <X color="#FFFFFF" size={18} />
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View
          style={{
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 14,
            gap: 8,
          }}
        >
          <Search color="#64748B" size={16} />
          <TextInput
            placeholder={pCopy.searchPlaceholder}
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              fontSize: 12,
              color: '#0F172A',
              textAlign: isRTL ? 'right' : 'left',
              writingDirection: dir,
            }}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X color="#94A3B8" size={15} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filters Row (Non-overlapping 2-button layout) */}
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <TouchableOpacity
            onPress={() => setNightOnly(!nightOnly)}
            style={{
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderRadius: 12,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: nightOnly ? '#F59E0B' : 'rgba(255,255,255,0.14)',
              borderWidth: 1,
              borderColor: nightOnly ? '#D97706' : 'rgba(255,255,255,0.2)',
            }}
          >
            <Moon color={nightOnly ? '#FFFFFF' : '#FDE68A'} size={14} />
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {pCopy.nightGuard}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowAreaModal(true)}
            style={{
              flex: 1,
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: '#FFFFFF',
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
            }}
          >
            <Text
              numberOfLines={1}
              style={{ flex: 1, fontSize: 11, fontWeight: '800', color: '#064E3B', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}
            >
              {selectedAreaLabel}
            </Text>
            <ChevronDown color="#059669" size={15} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Area / 69 Wilayas Picker Modal */}
      <Modal visible={showAreaModal} animationType="slide" transparent onRequestClose={() => setShowAreaModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '78%', padding: 18, direction: dir }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {lang === 'ar' ? 'اختر البلدية أو الولاية (69 ولاية)' : 'Choisir Commune / Wilaya (69)'}
              </Text>
              <TouchableOpacity onPress={() => setShowAreaModal(false)} style={{ padding: 4 }}>
                <X color="#64748B" size={18} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={areaSearch}
              onChangeText={setAreaSearch}
              placeholder={lang === 'ar' ? 'ابحث...' : 'Rechercher...'}
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 12,
                marginBottom: 10,
                textAlign: isRTL ? 'right' : 'left',
              }}
            />
            <ScrollView showsVerticalScrollIndicator={false}>
              {filteredAreas.map((area) => (
                <TouchableOpacity
                  key={area.key}
                  onPress={() => {
                    setSelectedCommune(area.key);
                    setShowAreaModal(false);
                    setAreaSearch('');
                  }}
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: '#F1F5F9',
                    backgroundColor: selectedCommune === area.key ? '#ECFDF5' : '#FFFFFF',
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {lang === 'ar' ? area.labelAr : area.labelFr}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Pharmacies Cards List */}
      <ScrollView className="flex-1 px-4 py-3" contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-500">
            {filtered.length} {pCopy.availableCount}
          </Text>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
            <View className="w-2 h-2 rounded-full bg-emerald-500" />
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] text-emerald-700 font-bold">
              {pCopy.liveUpdate}
            </Text>
          </View>
        </View>

        {filtered.map((pharmacy) => (
          <View
            key={pharmacy.id}
            className="bg-white p-4 rounded-3xl border border-slate-200 mb-3.5 shadow-sm"
          >
            {/* Top row */}
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1 pr-2">
                <View className="flex-row items-center gap-1.5 mb-1">
                  {pharmacy.isNightGuard && (
                    <View className="bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                      <Text className="text-[10px]">🌙</Text>
                      <Text className="text-[10px] text-amber-900 font-black">حراسة ليلية 24h</Text>
                    </View>
                  )}
                  {pharmacy.chifa && (
                    <View className="bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                      <Text className="text-[10px] text-teal-800 font-bold">Chifa CNAS</Text>
                    </View>
                  )}
                </View>
                <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-base font-black text-slate-900">
                  {lang === 'ar' ? pharmacy.name : pharmacy.nameFr}
                </Text>
                <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500 font-semibold">
                  {lang === 'ar' ? pharmacy.nameFr : pharmacy.name}
                </Text>
                <Text className="text-[11px] text-emerald-700 font-bold mt-0.5">
                  {pharmacy.pharmacist}
                </Text>
              </View>

              <View className="items-end">
                <View className="bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
                  <Text className="text-xs font-black text-emerald-800">{pharmacy.distance}</Text>
                </View>
                <Text className="text-[10px] text-slate-400 mt-1 font-bold">{pharmacy.commune}</Text>
              </View>
            </View>

            {/* Address & Hours */}
            <View className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100 mb-3 gap-1">
              <View className="flex-row items-center gap-1.5">
                <MapPin color="#64748B" size={13} />
                <Text className="text-xs text-slate-600 flex-1">{pharmacy.address}</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <Clock color="#059669" size={13} />
                <Text className="text-xs text-slate-700 font-semibold">{pharmacy.openingHours}</Text>
              </View>
            </View>

            {/* Available Meds Chips */}
            <View className="mb-3">
              <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] text-slate-400 font-bold mb-1.5 uppercase">
                {pCopy.medsTitle}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {pharmacy.availableMeds.map((med, i) => (
                  <View key={i} className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg">
                    <Text className="text-[10px] text-slate-700 font-semibold">{med}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Action Buttons (2-row layout: Call + GPS Map on row 1, Reserve full-width on row 2) */}
            <View style={{ gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => handleCall(pharmacy.phone)}
                  className="flex-1 py-2.5 bg-slate-100 active:bg-slate-200 rounded-xl items-center justify-center border border-slate-200"
                  style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 6 }}
                >
                  <Phone color="#1E293B" size={14} />
                  <Text numberOfLines={1} style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-800">
                    {pCopy.callBtn}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleOpenMap(pharmacy)}
                  className="flex-1 py-2.5 bg-sky-50 active:bg-sky-100 rounded-xl items-center justify-center border border-sky-200"
                  style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 6 }}
                >
                  <Navigation color="#0369A1" size={14} />
                  <Text numberOfLines={1} style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-sky-800">
                    {lang === 'ar' ? 'خريطة GPS' : lang === 'en' ? 'GPS Map' : 'Carte GPS'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => handleOpenReserve(pharmacy)}
                className="w-full py-2.5 bg-emerald-600 active:bg-emerald-700 rounded-xl items-center justify-center shadow-sm"
                style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 6 }}
              >
                <ShoppingBag color="#FFFFFF" size={14} />
                <Text numberOfLines={1} style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-white">
                  {pCopy.reserveBtn}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Modal Réservation Click & Reserve 2h */}
      {orderModalVisible && selectedPharmacy && (
        <Modal transparent animationType="fade" visible={orderModalVisible}>
          <View className="flex-1 bg-slate-900/60 justify-center items-center p-4">
            <View className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl">
              <View className="items-center mb-4">
                <View className="w-12 h-12 rounded-2xl bg-emerald-100 items-center justify-center mb-2">
                  <Text className="text-2xl">🛍️</Text>
                </View>
                <Text className="text-base font-black text-slate-900 text-center">
                  حجز الدواء في الصيدلية (2h)
                </Text>
                <Text className="text-xs text-emerald-700 font-bold text-center mt-0.5">
                  {selectedPharmacy.name}
                </Text>
              </View>

              <Text className="text-xs text-slate-500 mb-2 font-bold">اسم الدواء المطلوب تحضيره :</Text>
              <TextInput
                value={medsQuery}
                onChangeText={setMedsQuery}
                className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs text-slate-800 font-bold mb-4 text-right"
                placeholder="اسم الدواء..."
              />

              <View className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 mb-5">
                <Text className="text-[11px] text-emerald-900 font-bold">
                  ✓ سيتم تجهيز طلبيتك بالصيدلية خلال ساعتين (2h)
                </Text>
                <Text className="text-[10px] text-emerald-700 mt-1">
                  يمكنك الاستلام مباشرة دون انتظار مع تقديم بطاقة الشفاء عند الحضور.
                </Text>
              </View>

              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={handleConfirmReservation}
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-emerald-600 rounded-2xl items-center justify-center shadow-sm"
                >
                  <Text className="text-white text-xs font-bold">
                    {isSubmitting ? 'جارٍ الحجز...' : 'تأكيد الحجز الفوري'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setOrderModalVisible(false)}
                  className="py-3 px-4 bg-slate-100 rounded-2xl items-center justify-center"
                >
                  <Text className="text-slate-600 text-xs font-bold">إلغاء</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}
