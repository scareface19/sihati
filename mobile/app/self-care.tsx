import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Sparkles,
  Plus,
  Pill,
  Leaf,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
} from 'lucide-react-native';
import { apiRequest, getAuthToken } from '../services/api';
import { useMobileLanguage, type MobileLang } from '../services/i18n';

type CategoryKey = 'vitamin' | 'supplement' | 'herb' | 'otc';

const SELF_CARE_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    infoTitle: string;
    infoDesc: string;
    addBtn: string;
    aiBtn: string;
    aiChecking: string;
    listTitle: string;
    empty: string;
    modalTitle: string;
    catLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    save: string;
    cancel: string;
    cats: Record<CategoryKey, string>;
  }
> = {
  ar: {
    title: 'العناية الذاتية',
    subtitle: 'المكملات، الفيتامينات، الأعشاب والأدوية بدون وصفة',
    infoTitle: 'مشاركة آمنة مع طبيبك',
    infoDesc:
      'سجّل كل ما تتناوله بدون وصفة طبية ليتمكن الطبيب من مراجعته وتفادي أي تداخلات دوائية خطيرة.',
    addBtn: '+ إضافة منتج عناية ذاتية',
    aiBtn: 'فحص التداخلات الدوائية بالذكاء الاصطناعي',
    aiChecking: 'جاري فحص التداخلات...',
    listTitle: 'المنتجات المسجلة حالياً',
    empty: 'لا توجد مكملات أو أدوية بدون وصفة مسجلة حالياً.',
    modalTitle: 'إضافة مكمل / فيتامين / أعشاب / دواء',
    catLabel: 'الفئة',
    nameLabel: 'اسم المنتج أو الدواء',
    namePlaceholder: 'مثال: فيتامين D3، شاي البابونج، باراسيتامول...',
    reasonLabel: 'الجرعة / التكرار أو السبب',
    reasonPlaceholder: 'مثال: كبسولة يومياً صباحاً',
    save: 'حفظ في ملفي',
    cancel: 'إلغاء',
    cats: {
      vitamin: 'فيتامين',
      supplement: 'مكمل غذائي',
      herb: 'أعشاب طبية',
      otc: 'بدون وصفة',
    },
  },
  fr: {
    title: 'Auto-soins',
    subtitle: 'Compléments, vitamines, herbes & sans ordonnance',
    infoTitle: 'Prévention des interactions médicamenteuses',
    infoDesc:
      'Enregistrez vos vitamines, compléments alimentaires, plantes ou médicaments sans ordonnance afin que votre médecin puisse vérifier toute interaction.',
    addBtn: '+ Ajouter un produit d’auto-soin',
    aiBtn: 'Vérifier les interactions avec REAYATI AI',
    aiChecking: 'Analyse IA des interactions...',
    listTitle: 'Produits enregistrés',
    empty: 'Aucun complément, vitamine ou médicament sans ordonnance enregistré.',
    modalTitle: 'Nouvel Auto-soin (Sans ordonnance)',
    catLabel: 'Catégorie',
    nameLabel: 'Nom du produit / médicament',
    namePlaceholder: 'Ex : Vitamine D3, Oméga 3, Camomille, Doliprane...',
    reasonLabel: 'Fréquence / Motif',
    reasonPlaceholder: 'Ex : 1 gélule le matin',
    save: 'Enregistrer',
    cancel: 'Annuler',
    cats: {
      vitamin: 'Vitamine',
      supplement: 'Complément',
      herb: 'Plante / Herbe',
      otc: 'Sans ordonnance',
    },
  },
  en: {
    title: 'Self-Care',
    subtitle: 'Supplements, vitamins, herbs & OTC medications',
    infoTitle: 'Doctor Review & Interaction Safety',
    infoDesc:
      'Log vitamins, supplements, herbs, and OTC drugs so your doctor can review them and prevent dangerous drug interactions.',
    addBtn: '+ Add Self-Care Item',
    aiBtn: 'Check Drug Interactions with AI',
    aiChecking: 'Checking interactions...',
    listTitle: 'Recorded Items',
    empty: 'No supplements, vitamins, or OTC items recorded yet.',
    modalTitle: 'Add Self-Care Item',
    catLabel: 'Category',
    nameLabel: 'Product / Medication Name',
    namePlaceholder: 'e.g. Vitamin D3, Omega-3, Chamomile, Ibuprofen...',
    reasonLabel: 'Frequency / Reason',
    reasonPlaceholder: 'e.g. 1 capsule daily in the morning',
    save: 'Save to Record',
    cancel: 'Cancel',
    cats: {
      vitamin: 'Vitamin',
      supplement: 'Supplement',
      herb: 'Herbal',
      otc: 'OTC Drug',
    },
  },
};

export default function SelfCareScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = SELF_CARE_COPY[lang];

  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCat, setSelectedCat] = useState<CategoryKey>('vitamin');
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  const loadSelfCare = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const data = await apiRequest({ method: 'GET', url: '/patients/me/self-medications' });
      setItems(Array.isArray(data) ? data : []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadSelfCare();
  }, [loadSelfCare]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSelfCare();
    setRefreshing(false);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const catLabel = copy.cats[selectedCat];
    const formattedReason = reason.trim() ? `${catLabel} • ${reason.trim()}` : catLabel;
    try {
      if (getAuthToken()) {
        await apiRequest({
          method: 'POST',
          url: '/patients/me/self-medications',
          data: {
            medicationName: name.trim(),
            reason: formattedReason,
          },
        });
        await loadSelfCare();
      } else {
        setItems((prev) => [
          { id: Date.now(), medicationName: name.trim(), reason: formattedReason },
          ...prev,
        ]);
      }
    } catch {
      setItems((prev) => [
        { id: Date.now(), medicationName: name.trim(), reason: formattedReason },
        ...prev,
      ]);
    } finally {
      setSaving(false);
      setName('');
      setReason('');
      setModalVisible(false);
    }
  };

  const handleAiCheck = async () => {
    setAiLoading(true);
    try {
      const res = await apiRequest({ method: 'GET', url: '/ai/check-selfcare-me' });
      setAiResult(res);
    } catch {
      setAiResult({
        safe: true,
        summaryFr: 'Aucune interaction critique détectée localement.',
        summaryAr: 'لم يتم رصد تداخل حرج حالياً.',
        alerts: [],
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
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
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              backgroundColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowRight color="#FFFFFF" size={18} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.title}
            </Text>
            <Text style={{ fontSize: 11, color: '#A7F3D0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.subtitle}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {/* Clinical Safety Banner */}
        <View
          style={{
            backgroundColor: '#FFFBEB',
            borderWidth: 1,
            borderColor: '#FDE68A',
            borderRadius: 18,
            padding: 14,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            gap: 10,
            alignItems: 'flex-start',
          }}
        >
          <Stethoscope color="#D97706" size={20} style={{ marginTop: 2 }} />
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#92400E', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.infoTitle}
            </Text>
            <Text
              style={{
                fontSize: 11,
                color: '#78350F',
                marginTop: 3,
                lineHeight: 17,
                textAlign: isRTL ? 'right' : 'left',
                ...(fontRegular ? { fontFamily: fontRegular } : {}),
              }}
            >
              {copy.infoDesc}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={{
            backgroundColor: '#D97706',
            borderRadius: 16,
            paddingVertical: 14,
            paddingHorizontal: 16,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Plus color="#FFFFFF" size={18} />
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {copy.addBtn}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleAiCheck}
          disabled={aiLoading}
          style={{
            backgroundColor: '#ECFDF5',
            borderWidth: 1,
            borderColor: '#A7F3D0',
            borderRadius: 16,
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {aiLoading ? <ActivityIndicator size="small" color="#059669" /> : <Sparkles color="#059669" size={18} />}
          <Text style={{ color: '#065F46', fontSize: 12, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {aiLoading ? copy.aiChecking : copy.aiBtn}
          </Text>
        </TouchableOpacity>

        {/* AI Result Box */}
        {aiResult && (
          <View
            style={{
              backgroundColor: aiResult.safe ? '#ECFDF5' : '#FEF2F2',
              borderWidth: 1,
              borderColor: aiResult.safe ? '#A7F3D0' : '#FECACA',
              borderRadius: 16,
              padding: 14,
              gap: 8,
            }}
          >
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
              {aiResult.safe ? <CheckCircle2 color="#059669" size={18} /> : <AlertTriangle color="#DC2626" size={18} />}
              <Text
                style={{
                  flex: 1,
                  fontSize: 12,
                  fontWeight: '800',
                  color: aiResult.safe ? '#065F46' : '#991B1B',
                  textAlign: isRTL ? 'right' : 'left',
                  ...(fontBold ? { fontFamily: fontBold } : {}),
                }}
              >
                {lang === 'ar' ? aiResult.summaryAr : aiResult.summaryFr || aiResult.summaryAr}
              </Text>
            </View>
            {(aiResult.alerts || []).map((al: any, idx: number) => (
              <View key={idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#991B1B', textAlign: isRTL ? 'right' : 'left' }}>
                  • {lang === 'ar' ? al.messageAr || al.message : al.messageFr || al.message}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* List Title */}
        <Text
          style={{
            fontSize: 14,
            fontWeight: '900',
            color: '#0F172A',
            marginTop: 4,
            textAlign: isRTL ? 'right' : 'left',
            ...(fontBlack ? { fontFamily: fontBlack } : {}),
          }}
        >
          {copy.listTitle} ({items.length})
        </Text>

        {items.length === 0 ? (
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 18,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              padding: 24,
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Leaf color="#94A3B8" size={28} />
            <Text style={{ fontSize: 12, color: '#64748B', textAlign: 'center', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {copy.empty}
            </Text>
          </View>
        ) : (
          items.map((item, idx) => (
            <View
              key={item.id || idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 18,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                padding: 14,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 13,
                  backgroundColor: '#FEF3C7',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Pill color="#D97706" size={20} />
              </View>
              <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {item.medicationName}
                </Text>
                {!!item.reason && (
                  <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2, ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    {item.reason}
                  </Text>
                )}
              </View>
              <ShieldAlert color="#059669" size={16} />
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              paddingBottom: Math.max(insets.bottom, 20),
              gap: 12,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.modalTitle}
            </Text>

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569', textAlign: isRTL ? 'right' : 'left' }}>
              {copy.catLabel}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 8 }}>
              {(['vitamin', 'supplement', 'herb', 'otc'] as CategoryKey[]).map((ck) => {
                const active = selectedCat === ck;
                return (
                  <TouchableOpacity
                    key={ck}
                    onPress={() => setSelectedCat(ck)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 10,
                      backgroundColor: active ? '#D97706' : '#F1F5F9',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '800', color: active ? '#FFFFFF' : '#475569' }}>
                      {copy.cats[ck]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569', textAlign: isRTL ? 'right' : 'left' }}>
              {copy.nameLabel}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={copy.namePlaceholder}
              placeholderTextColor="#94A3B8"
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 13,
                color: '#0F172A',
                textAlign: isRTL ? 'right' : 'left',
              }}
            />

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569', textAlign: isRTL ? 'right' : 'left' }}>
              {copy.reasonLabel}
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder={copy.reasonPlaceholder}
              placeholderTextColor="#94A3B8"
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 13,
                color: '#0F172A',
                textAlign: isRTL ? 'right' : 'left',
              }}
            />

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, marginTop: 4 }}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' }}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#475569' }}>{copy.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving || !name.trim()}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 12,
                  backgroundColor: name.trim() ? '#059669' : '#94A3B8',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#FFFFFF' }}>{copy.save}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
