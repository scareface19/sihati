import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Droplets, Footprints, Moon, Dumbbell, Plus, Minus, ArrowRight, Award } from 'lucide-react-native';
import { useMobileLanguage } from '../services/i18n';

export default function HealthHabitsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();

  const [waterGlasses, setWaterGlasses] = useState(5);
  const [steps, setSteps] = useState(5200);
  const [sportMinutes, setSportMinutes] = useState(25);
  const [sleepHours, setSleepHours] = useState(7.5);

  const waterPct = Math.min(100, Math.round((waterGlasses / 8) * 100));
  const stepsPct = Math.min(100, Math.round((steps / 8000) * 100));
  const sportPct = Math.min(100, Math.round((sportMinutes / 45) * 100));
  const sleepPct = Math.min(100, Math.round((sleepHours / 8) * 100));
  const totalScore = Math.round((waterPct + stepsPct + sportPct + sleepPct) / 4);

  const cards = [
    {
      title: lang === 'ar' ? 'شرب الماء اليومي' : lang === 'en' ? 'Daily Water Intake' : 'Hydratation quotidienne',
      value: `${waterGlasses} / 8 ${lang === 'ar' ? 'أكواب' : 'verres'} (${(waterGlasses * 0.25).toFixed(2)} L)`,
      pct: waterPct,
      color: '#0284C7',
      bg: '#F0F9FF',
      Icon: Droplets,
      onDec: () => setWaterGlasses((v) => Math.max(0, v - 1)),
      onInc: () => setWaterGlasses((v) => Math.min(16, v + 1)),
    },
    {
      title: lang === 'ar' ? 'المشي والخطوات' : lang === 'en' ? 'Daily Walking Steps' : 'Marche & Pas quotidiens',
      value: `${steps.toLocaleString()} / 8,000 ${lang === 'ar' ? 'خطوة' : 'pas'}`,
      pct: stepsPct,
      color: '#059669',
      bg: '#ECFDF5',
      Icon: Footprints,
      onDec: () => setSteps((v) => Math.max(0, v - 500)),
      onInc: () => setSteps((v) => v + 500),
    },
    {
      title: lang === 'ar' ? 'النشاط البدني والرياضة' : lang === 'en' ? 'Physical Activity' : 'Activité physique & Sport',
      value: `${sportMinutes} / 45 ${lang === 'ar' ? 'دقيقة' : 'min'}`,
      pct: sportPct,
      color: '#EA580C',
      bg: '#FFF7ED',
      Icon: Dumbbell,
      onDec: () => setSportMinutes((v) => Math.max(0, v - 5)),
      onInc: () => setSportMinutes((v) => v + 5),
    },
    {
      title: lang === 'ar' ? 'ساعات النوم' : lang === 'en' ? 'Sleep Duration' : 'Heures de sommeil',
      value: `${sleepHours} / 8 ${lang === 'ar' ? 'ساعات' : 'heures'}`,
      pct: sleepPct,
      color: '#7C3AED',
      bg: '#F5F3FF',
      Icon: Moon,
      onDec: () => setSleepHours((v) => Math.max(0, Number((v - 0.5).toFixed(1)))),
      onInc: () => setSleepHours((v) => Math.min(14, Number((v + 0.5).toFixed(1)))),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View
        style={{
          backgroundColor: '#064E3B',
          paddingHorizontal: 16,
          paddingTop: Math.max(insets.top, 20) + 10,
          paddingBottom: 20,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
        }}
      >
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}
          >
            <ArrowRight color="#FFFFFF" size={18} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: '#FFFFFF', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {lang === 'ar' ? 'تتبع العادات الصحية اليومية' : lang === 'en' ? 'Daily Health Habits' : 'Suivi des Habitudes Santé'}
            </Text>
            <Text style={{ fontSize: 11, color: '#A7F3D0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'شرب الماء، المشي، الرياضة وساعات النوم' : 'Eau, marche, sport et sommeil'}
            </Text>
          </View>
        </View>

        <View
          style={{
            marginTop: 14,
            backgroundColor: 'rgba(255,255,255,0.12)',
            borderRadius: 16,
            padding: 12,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
            <Award color="#FDE68A" size={20} />
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'مؤشر الالتزام الصحي اليوم' : 'Score bien-être du jour'}
            </Text>
          </View>
          <Text style={{ color: '#6EE7B7', fontSize: 18, fontWeight: '900' }}>{totalScore}%</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }} contentContainerStyle={{ paddingVertical: 16, gap: 12 }}>
        {cards.map((c, idx) => (
          <View key={idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <c.Icon color={c.color} size={20} />
                </View>
                <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                  <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>{c.title}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: c.color, marginTop: 2, ...(fontBold ? { fontFamily: fontBold } : {}) }}>{c.value}</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity onPress={c.onDec} style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' }}>
                  <Minus color="#334155" size={16} />
                </TouchableOpacity>
                <TouchableOpacity onPress={c.onInc} style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: c.color, alignItems: 'center', justifyContent: 'center' }}>
                  <Plus color="#FFFFFF" size={16} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ height: 8, backgroundColor: '#F1F5F9', borderRadius: 6, overflow: 'hidden' }}>
              <View style={{ width: `${c.pct}%`, height: '100%', backgroundColor: c.color, borderRadius: 6 }} />
            </View>
            <Text style={{ fontSize: 10, color: '#64748B', marginTop: 4, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {c.pct}% {lang === 'ar' ? 'من الهدف اليومي' : 'de l’objectif'}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
