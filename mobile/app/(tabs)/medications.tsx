import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { apiRequest, getAuthToken } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const MED_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    tabPrescribed: string;
    tabSelf: string;
    noRx: string;
    rxBy: string;
    addSelf: string;
    modalTitle: string;
    medName: string;
    medReason: string;
    save: string;
    cancel: string;
  }
> = {
  ar: {
    title: 'الأدوية والوصفات الطبية',
    subtitle: 'تتبع مواعيد العلاج والوصفات الإلكترونية',
    tabPrescribed: 'الوصفات الطبية',
    tabSelf: 'العناية الذاتية',
    noRx: 'لا توجد وصفات طبية مسجلة حالياً.',
    rxBy: 'وصفة من الطبيب',
    addSelf: '+ تسجيل مكمل / فيتامين / أعشاب / دواء بدون وصفة',
    modalTitle: 'قسم العناية الذاتية (مكملات وأعشاب)',
    medName: 'اسم الدواء',
    medReason: 'التكرار أو السبب',
    save: 'إضافة',
    cancel: 'إلغاء',
  },
  fr: {
    title: 'Traitements & Ordonnances',
    subtitle: 'Suivi de vos e-ordonnances et prises personnelles',
    tabPrescribed: 'Ordonnances',
    tabSelf: 'Auto-soins',
    noRx: 'Aucune ordonnance enregistrée pour le moment.',
    rxBy: 'Prescrit par',
    addSelf: '+ Ajouter complément / vitamine / herbe / OTC',
    modalTitle: 'Espace Auto-soins (Sans ordonnance)',
    medName: 'Nom du médicament',
    medReason: 'Fréquence / Motif',
    save: 'Enregistrer',
    cancel: 'Annuler',
  },
  en: {
    title: 'Medications & Prescriptions',
    subtitle: 'Track e-prescriptions and personal treatments',
    tabPrescribed: 'Prescriptions',
    tabSelf: 'Self-Care',
    noRx: 'No prescriptions recorded yet.',
    rxBy: 'Prescribed by',
    addSelf: '+ Add supplement / vitamin / herb / OTC',
    modalTitle: 'Self-Care Section',
    medName: 'Medication name',
    medReason: 'Frequency / Reason',
    save: 'Save',
    cancel: 'Cancel',
  },
};

export default function MedicationsScreen() {
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = MED_COPY[lang];
  const params = useLocalSearchParams<{ tab?: string }>();

  const [activeTab, setActiveTab] = useState<'prescribed' | 'selfMed'>(
    params.tab === 'selfMed' ? 'selfMed' : 'prescribed'
  );
  useEffect(() => {
    if (params.tab === 'selfMed') setActiveTab('selfMed');
  }, [params.tab]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [selfMeds, setSelfMeds] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [newSelfMedName, setNewSelfMedName] = useState('');
  const [newSelfMedReason, setNewSelfMedReason] = useState('');

  const loadData = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const [rxData, smData] = await Promise.all([
        apiRequest({ method: 'GET', url: '/prescriptions/my-prescriptions' }).catch(() => []),
        apiRequest({ method: 'GET', url: '/patients/me/self-medications' }).catch(() => []),
      ]);
      setPrescriptions(Array.isArray(rxData) ? rxData : []);
      setSelfMeds(Array.isArray(smData) ? smData : []);
    } catch {
      // ignore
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

  const handleAddSelfMed = async () => {
    if (!newSelfMedName.trim()) return;
    try {
      if (getAuthToken()) {
        await apiRequest({
          method: 'POST',
          url: '/patients/me/self-medications',
          data: {
            medicationName: newSelfMedName.trim(),
            reason: newSelfMedReason.trim() || 'Traitement personnel',
          },
        });
        await loadData();
      } else {
        setSelfMeds((prev) => [
          ...prev,
          { id: Date.now(), medicationName: newSelfMedName.trim(), reason: newSelfMedReason.trim() },
        ]);
      }
    } catch {
      setSelfMeds((prev) => [
        ...prev,
        { id: Date.now(), medicationName: newSelfMedName.trim(), reason: newSelfMedReason.trim() },
      ]);
    }
    setNewSelfMedName('');
    setNewSelfMedReason('');
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View className="px-4 py-3 bg-white border-b border-slate-200" style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
        <Text style={{ textAlign: isRTL ? 'right' : 'left', width: '100%', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xl font-black text-slate-900">
          {copy.title}
        </Text>
        <Text style={{ textAlign: isRTL ? 'right' : 'left', width: '100%', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-xs text-slate-400">
          {copy.subtitle}
        </Text>

        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', width: '100%' }} className="mt-3 bg-slate-100 p-1 rounded-xl">
          <TouchableOpacity
            onPress={() => setActiveTab('prescribed')}
            className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'prescribed' ? 'bg-white shadow-sm' : ''}`}
          >
            <Text
              style={fontBold ? { fontFamily: fontBold } : undefined}
              className={`text-xs font-bold ${activeTab === 'prescribed' ? 'text-emerald-700' : 'text-slate-600'}`}
            >
              {copy.tabPrescribed} ({prescriptions.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('selfMed')}
            className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'selfMed' ? 'bg-white shadow-sm' : ''}`}
          >
            <Text
              style={fontBold ? { fontFamily: fontBold } : undefined}
              className={`text-xs font-bold ${activeTab === 'selfMed' ? 'text-emerald-700' : 'text-slate-600'}`}
            >
              {copy.tabSelf} ({selfMeds.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="px-4 py-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {activeTab === 'prescribed' ? (
          prescriptions.length === 0 ? (
            <View className="bg-white rounded-2xl p-6 border border-slate-200 items-center">
              <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-xs text-slate-500">
                {copy.noRx}
              </Text>
            </View>
          ) : (
            prescriptions.map((rx: any, idx: number) => (
              <View key={`rx-${rx.id ?? idx}`} className="bg-white rounded-2xl p-4 border border-slate-200 mb-3">
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="justify-between items-center mb-2">
                  <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-emerald-700">
                    {copy.rxBy}: Dr. {rx.doctor?.user?.firstName || ''} {rx.doctor?.user?.lastName || ''}
                  </Text>
                  <Text className="text-[10px] text-slate-400">
                    {rx.createdAt ? new Date(rx.createdAt).toLocaleDateString('fr-FR') : ''}
                  </Text>
                </View>
                {rx.qrCodeHash ? (
                  <Text style={{ textAlign: isRTL ? 'right' : 'left' }} className="text-[10px] font-mono text-emerald-600 mb-1.5">
                    {rx.qrCodeHash}
                  </Text>
                ) : null}
                {(rx.items || []).map((item: any, j: number) => (
                  <View key={`item-${j}`} style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }} className="py-1.5 border-t border-slate-100">
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900">
                      💊 {item.medication?.brandName || item.customMedicationName || item.medicationName || item.name}
                    </Text>
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-[11px] text-slate-500 mt-0.5">
                      {[item.dosageInstructions || item.dosage, item.frequency, item.duration].filter(Boolean).join(' • ')}
                    </Text>
                  </View>
                ))}
              </View>
            ))
          )
        ) : (
          <View>
            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              className="w-full py-3 bg-emerald-600 rounded-xl items-center mb-3"
            >
              <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-white text-xs font-bold">
                {copy.addSelf}
              </Text>
            </TouchableOpacity>
            {selfMeds.map((sm: any, idx: number) => (
              <View key={`sm-${sm.id ?? idx}`} className="bg-white rounded-2xl p-4 border border-slate-200 mb-3">
                <Text className="text-xs font-black text-slate-900">💊 {sm.medicationName || sm.name}</Text>
                <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-[11px] text-slate-500 mt-1">
                  {sm.reason || sm.frequency || '—'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl p-5">
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-sm font-black text-slate-900 mb-3">
              {copy.modalTitle}
            </Text>
            <TextInput
              value={newSelfMedName}
              onChangeText={setNewSelfMedName}
              placeholder={copy.medName}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs bg-slate-50 mb-3"
            />
            <TextInput
              value={newSelfMedReason}
              onChangeText={setNewSelfMedReason}
              placeholder={copy.medReason}
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs bg-slate-50 mb-4"
            />
            <View className="flex-row gap-2">
              <TouchableOpacity onPress={() => setModalVisible(false)} className="flex-1 py-3 bg-slate-100 rounded-xl items-center">
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-700">{copy.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddSelfMed} className="flex-1 py-3 bg-emerald-600 rounded-xl items-center">
                <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-white">{copy.save}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
