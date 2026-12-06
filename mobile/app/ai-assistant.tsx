import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Sparkles, ShieldAlert, Stethoscope, ArrowRight, AlertTriangle, CheckCircle2, Calendar } from 'lucide-react-native';
import { apiRequest, getAuthToken } from '../services/api';
import { useMobileLanguage } from '../services/i18n';

export default function AiAssistantScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();

  const [tab, setTab] = useState<'TRIAGE' | 'SELFCARE'>('TRIAGE');
  const [symptoms, setSymptoms] = useState('');
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageResult, setTriageResult] = useState<any>(null);

  const [selfCareLoading, setSelfCareLoading] = useState(false);
  const [selfCareResult, setSelfCareResult] = useState<any>(null);

  const runTriage = async () => {
    if (!symptoms.trim()) {
      Alert.alert(
        lang === 'ar' ? 'تنبيه' : 'Info',
        lang === 'ar' ? 'يرجى وصف الأعراض التي تشعر بها.' : 'Veuillez décrire vos symptômes.',
      );
      return;
    }
    setTriageLoading(true);
    try {
      const res = await apiRequest({
        method: 'POST',
        url: '/ai/triage',
        data: { symptoms: symptoms.trim() },
      });
      setTriageResult(res);
    } catch {
      Alert.alert('Erreur', lang === 'ar' ? 'تعذر الاتصال بالمساعد الذكي.' : 'Impossible de joindre le service IA.');
    } finally {
      setTriageLoading(false);
    }
  };

  const runSelfCareCheck = useCallback(async () => {
    if (!getAuthToken()) {
      Alert.alert('Info', lang === 'ar' ? 'يرجى تسجيل الدخول أولاً.' : 'Veuillez vous connecter.');
      return;
    }
    setSelfCareLoading(true);
    try {
      const res = await apiRequest({
        method: 'GET',
        url: '/ai/check-selfcare-me',
      });
      setSelfCareResult(res);
    } catch {
      Alert.alert('Erreur', lang === 'ar' ? 'تعذر فحص التداخلات حالياً.' : 'Impossible de vérifier les interactions.');
    } finally {
      setSelfCareLoading(false);
    }
  }, [lang]);

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View
        style={{
          backgroundColor: '#064E3B',
          paddingHorizontal: 16,
          paddingTop: Math.max(insets.top, 20) + 10,
          paddingBottom: 18,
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
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles color="#FDE68A" size={16} />
              <Text style={{ fontSize: 18, fontWeight: '900', color: '#FFFFFF', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {lang === 'ar' ? 'رعايتي AI • المساعد السريري' : lang === 'en' ? 'REAYATI AI Assistant' : 'REAYATI AI • Copilote Santé'}
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: '#A7F3D0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'توجيه الأعراض وفحص تداخلات العناية الذاتية (قانون 18-07)' : 'Pré-triage & détection d’interactions (Loi 18-07)'}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 4, marginTop: 14, gap: 4 }}>
          <TouchableOpacity
            onPress={() => setTab('TRIAGE')}
            style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: tab === 'TRIAGE' ? '#FFFFFF' : 'transparent' }}
          >
            <Text style={{ fontSize: 12, fontWeight: '800', color: tab === 'TRIAGE' ? '#064E3B' : '#E2E8F0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'تقييم الأعراض' : 'Pré-triage IA'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setTab('SELFCARE');
              runSelfCareCheck();
            }}
            style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: tab === 'SELFCARE' ? '#FFFFFF' : 'transparent' }}
          >
            <Text style={{ fontSize: 12, fontWeight: '800', color: tab === 'SELFCARE' ? '#064E3B' : '#E2E8F0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'فحص التداخلات' : 'Check Self-Care'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }} contentContainerStyle={{ paddingVertical: 16, gap: 12 }}>
        {tab === 'TRIAGE' ? (
          <>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', marginBottom: 8, textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {lang === 'ar' ? 'صف الأعراض التي تشعر بها قبل الموعد:' : 'Décrivez vos symptômes avant le rendez-vous :'}
              </Text>
              <TextInput
                value={symptoms}
                onChangeText={setSymptoms}
                multiline
                placeholder={lang === 'ar' ? 'مثال: ألم في الصدر، صداع، ارتفاع ضغط، أو حمى عند الطفل...' : 'Ex: maux de tête, palpitations, douleur...'}
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 14, padding: 12, minHeight: 88, fontSize: 13, textAlign: isRTL ? 'right' : 'left', marginBottom: 12 }}
              />
              <TouchableOpacity
                onPress={runTriage}
                disabled={triageLoading}
                style={{ backgroundColor: '#059669', paddingVertical: 13, borderRadius: 14, alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 6 }}
              >
                {triageLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Sparkles color="#FFFFFF" size={16} />
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {lang === 'ar' ? 'تحليل وتوجيه بالذكاء الاصطناعي' : 'Analyser avec REAYATI AI'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {triageResult && (
              <View
                style={{
                  backgroundColor: triageResult.urgentSos14 ? '#FFF1F2' : '#ECFDF5',
                  borderRadius: 20,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: triageResult.urgentSos14 ? '#FECDD3' : '#A7F3D0',
                  gap: 10,
                }}
              >
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
                  {triageResult.urgentSos14 ? <AlertTriangle color="#DC2626" size={20} /> : <Stethoscope color="#059669" size={20} />}
                  <Text style={{ fontSize: 14, fontWeight: '900', color: triageResult.urgentSos14 ? '#9F1239' : '#065F46', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    {lang === 'ar' ? `التخصص المقترح: ${triageResult.recommendedSpecialty?.ar}` : `Spécialité : ${triageResult.recommendedSpecialty?.fr}`}
                  </Text>
                </View>

                <Text style={{ fontSize: 12, color: '#1E293B', lineHeight: 20, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  {lang === 'ar' ? triageResult.adviceAr : lang === 'en' ? triageResult.adviceEn : triageResult.adviceFr}
                </Text>

                {triageResult.urgentSos14 ? (
                  <TouchableOpacity
                    onPress={() => router.push('/emergency-sos')}
                    style={{ backgroundColor: '#DC2626', paddingVertical: 12, borderRadius: 12, alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 6 }}
                  >
                    <AlertTriangle color="#FFFFFF" size={16} />
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {lang === 'ar' ? 'فتح شاشة الطوارئ (14)' : 'Ouvrir Urgence SOS (14)'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => router.push('/(tabs)/appointments')}
                    style={{ backgroundColor: '#059669', paddingVertical: 12, borderRadius: 12, alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 6 }}
                  >
                    <Calendar color="#FFFFFF" size={16} />
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {lang === 'ar' ? 'حجز موعد في هذا التخصص' : 'Prendre rendez-vous'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </>
        ) : (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              onPress={runSelfCareCheck}
              disabled={selfCareLoading}
              style={{ backgroundColor: '#059669', paddingVertical: 13, borderRadius: 14, alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 6 }}
            >
              {selfCareLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <ShieldAlert color="#FFFFFF" size={16} />
                  <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {lang === 'ar' ? 'فحص منتجات العناية الذاتية مع وصفاتي' : 'Vérifier mes produits Self-Care'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {selfCareResult && (
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', gap: 10 }}>
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
                  {selfCareResult.safe ? <CheckCircle2 color="#059669" size={20} /> : <AlertTriangle color="#D97706" size={20} />}
                  <Text style={{ flex: 1, fontSize: 13, fontWeight: '800', color: selfCareResult.safe ? '#065F46' : '#92400E', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {lang === 'ar' ? selfCareResult.summaryAr : selfCareResult.summaryFr}
                  </Text>
                </View>

                {(selfCareResult.alerts || []).map((al: any, i: number) => (
                  <View
                    key={i}
                    style={{
                      backgroundColor: al.severity === 'HIGH' ? '#FFF1F2' : '#FFFBEB',
                      borderWidth: 1,
                      borderColor: al.severity === 'HIGH' ? '#FECDD3' : '#FDE68A',
                      borderRadius: 12,
                      padding: 12,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: al.severity === 'HIGH' ? '#9F1239' : '#78350F', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {lang === 'ar' ? al.messageAr : lang === 'en' ? al.messageEn : al.messageFr}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
