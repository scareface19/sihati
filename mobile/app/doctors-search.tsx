import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMobileLanguage } from '../services/i18n';

export default function DoctorsSearchScreen() {
  const { fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const [query, setQuery] = useState('');

  const doctors = [
    {
      id: 1,
      name: 'د. محمد علي',
      specialty: 'طبيب عام',
      rating: '4.8',
      commune: 'سطيف (حي 1014 مسكن)',
      fee: '1500 دج',
      availability: 'متاح اليوم',
    },
    {
      id: 2,
      name: 'د. سارة أحمد',
      specialty: 'أخصائية أمراض القلب',
      rating: '4.7',
      commune: 'العلمة (شارع 1 نوفمبر)',
      fee: '2500 دج',
      availability: 'غداً 10:00',
    },
    {
      id: 3,
      name: 'د. ياسر محمود',
      specialty: 'أخصائي طب الأطفال',
      rating: '4.9',
      commune: 'عين ولمان',
      fee: '2000 دج',
      availability: 'متاح اليوم',
    },
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      doc.commune.toLowerCase().includes(q)
    );
  });

  const handleBook = (doctorName: string) => {
    Alert.alert(
      'تأكيد حجز الموعد',
      `تم إرسال طلب حجز موعد لدى ${doctorName}. ستصلك رسالة تأكيد عبر التطبيق.`,
      [{ text: 'حسناً' }],
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 14,
          backgroundColor: '#FFFFFF',
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
        }}
      >
        <Text
          style={{
            fontSize: 20,
            fontWeight: '900',
            color: '#0F172A',
            textAlign: 'right',
            writingDirection: 'rtl',
            ...(fontBlack ? { fontFamily: fontBlack } : {}),
          }}
        >
          البحث عن طبيب وحجز موعد
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: '#64748B',
            marginTop: 2,
            textAlign: 'right',
            writingDirection: 'rtl',
            ...(fontRegular ? { fontFamily: fontRegular } : {}),
          }}
        >
          شبكة الأطباء والعيادات المعتمدة في ولاية سطيف
        </Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث باسم الطبيب، العيادة أو التخصص..."
          placeholderTextColor="#94A3B8"
          style={{
            marginTop: 12,
            paddingHorizontal: 14,
            paddingVertical: 10,
            backgroundColor: '#F1F5F9',
            borderRadius: 12,
            fontSize: 13,
            textAlign: 'right',
            writingDirection: 'rtl',
            ...(fontRegular ? { fontFamily: fontRegular } : {}),
          }}
        />

        <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 12 }}>
          <View style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#D1FAE5', borderRadius: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              📍 ولاية: سطيف
            </Text>
          </View>
          <View style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#F1F5F9', borderRadius: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              بلدية: العلمة / سطيف
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingVertical: 16, gap: 14 }}
        showsVerticalScrollIndicator={false}
      >
        {filteredDoctors.map((doc) => (
          <View
            key={doc.id}
            style={{
              backgroundColor: '#FFFFFF',
              padding: 18,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12, flex: 1 }}>
                <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 22 }}>👨‍⚕️</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A', textAlign: 'right', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    {doc.name}
                  </Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#047857', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {doc.specialty}
                  </Text>
                </View>
              </View>

              <View style={{ backgroundColor: '#FFFBEB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, flexDirection: 'row-reverse', alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 12 }}>⭐</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#B45309', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {doc.rating}
                </Text>
              </View>
            </View>

            <View
              style={{
                backgroundColor: '#F8FAFC',
                padding: 12,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#F1F5F9',
                marginBottom: 12,
                gap: 4,
                alignItems: 'flex-end',
              }}
            >
              <Text style={{ fontSize: 12, color: '#475569', textAlign: 'right', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                📍 العنوان : {doc.commune}
              </Text>
              <Text style={{ fontSize: 12, color: '#475569', textAlign: 'right', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                💵 سعر الاستشارة : {doc.fee}
              </Text>
              <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700', textAlign: 'right', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                ⏱️ أقرب موعد : {doc.availability}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => handleBook(doc.name)}
              style={{
                width: '100%',
                paddingVertical: 12,
                backgroundColor: '#059669',
                borderRadius: 14,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                حجز موعد الآن
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
