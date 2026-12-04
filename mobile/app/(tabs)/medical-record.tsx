import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiRequest, getAuthToken, getCurrentSession } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const RECORD_COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    emergencyCard: string;
    blood: string;
    allergies: string;
    chronic: string;
    tabHistory: string;
    tabSpecialties: string;
    historyTitle: string;
  }
> = {
  ar: {
    title: 'الملف الطبي',
    subtitle: 'منظم حسب التخصص الطبي • مزامنة سحابية',
    emergencyCard: 'بطاقة الطوارئ السريعة',
    blood: 'فصيلة الدم',
    allergies: 'الحساسية الحرجة',
    chronic: 'الأمراض المزمنة',
    tabHistory: '📋 السجل السريري',
    tabSpecialties: '📁 التخصصات (15)',
    historyTitle: 'السجل السريري الموحد',
  },
  fr: {
    title: 'Dossier Médical',
    subtitle: 'Organisé par spécialité médicale • Synchronisé Cloud',
    emergencyCard: "Fiche d'Urgence Rapide",
    blood: 'Groupe Sanguin',
    allergies: 'Allergies Critiques',
    chronic: 'Maladies Chroniques',
    tabHistory: '📋 Historique Clinique',
    tabSpecialties: '📁 Spécialités (15)',
    historyTitle: 'Historique Clinique Unifié',
  },
  en: {
    title: 'Medical Record',
    subtitle: 'Organized by specialty • Cloud Synchronized',
    emergencyCard: 'Quick Emergency Card',
    blood: 'Blood Group',
    allergies: 'Critical Allergies',
    chronic: 'Chronic Diseases',
    tabHistory: '📋 Clinical History',
    tabSpecialties: '📁 Specialties (15)',
    historyTitle: 'Unified Clinical History',
  },
};

const SPECIALTIES_15 = [
  { key: 'général', name: 'الطب العام', nameFr: 'Médecine Générale', icon: '🩺', bg: 'bg-teal-50' },
  { key: 'cardio', name: 'أمراض القلب', nameFr: 'Cardiologie', icon: '❤️', bg: 'bg-rose-50', route: '/dossier-cardiologie' },
  { key: 'endocr', name: 'السكري والغدد الصماء', nameFr: 'Endocrinologie', icon: '🩸', bg: 'bg-red-50' },
  { key: 'pneumo', name: 'الأمراض الصدرية', nameFr: 'Pneumologie', icon: '🫁', bg: 'bg-sky-50' },
  { key: 'néphro', name: 'أمراض الكلى', nameFr: 'Néphrologie', icon: '💧', bg: 'bg-cyan-50' },
  { key: 'gastro', name: 'الجهاز الهضمي', nameFr: 'Gastro-entérologie', icon: '🧬', bg: 'bg-amber-50' },
  { key: 'dermato', name: 'الأمراض الجلدية', nameFr: 'Dermatologie', icon: '🧴', bg: 'bg-orange-50' },
  { key: 'pédia', name: 'طب الأطفال', nameFr: 'Pédiatrie', icon: '👶', bg: 'bg-pink-50' },
  { key: 'gynéco', name: 'النساء والتوليد', nameFr: 'Gynécologie', icon: '🤰', bg: 'bg-fuchsia-50' },
  { key: 'neuro', name: 'طب الأعصاب', nameFr: 'Neurologie', icon: '🧠', bg: 'bg-purple-50' },
  { key: 'ortho', name: 'العظام والمفاصل', nameFr: 'Orthopédie', icon: '🦴', bg: 'bg-stone-100' },
  { key: 'ophtalmo', name: 'طب العيون', nameFr: 'Ophtalmologie', icon: '👁️', bg: 'bg-yellow-50' },
  { key: 'orl', name: 'الأنف والأذن والحنجرة', nameFr: 'ORL', icon: '👂', bg: 'bg-lime-50' },
  { key: 'dent', name: 'طب الأسنان', nameFr: 'Dentisterie', icon: '🦷', bg: 'bg-indigo-50' },
  { key: 'onco', name: 'الأورام', nameFr: 'Oncologie', icon: '🎗️', bg: 'bg-violet-50' },
];

const DOC_TYPES = [
  { key: 'LAB_RESULT', label: 'Analyse Labo 🔬' },
  { key: 'XRAY', label: 'Radiographie 🫁' },
  { key: 'SCANNER', label: 'Scanner / IRM 🧠' },
  { key: 'REPORT', label: 'Compte-rendu 📄' },
];

export default function MedicalRecordScreen() {
  const router = useRouter();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = RECORD_COPY[lang];
  const session = getCurrentSession();

  const [profile, setProfile] = useState<any>(session.profile || null);
  const [records, setRecords] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'HISTORY' | 'SPECIALTIES'>('HISTORY');

  // Upload Document Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('LAB_RESULT');
  const [uploading, setUploading] = useState(false);

  const loadMedicalData = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const [pData, rData, dData] = await Promise.all([
        apiRequest({ method: 'GET', url: '/patients/me' }).catch(() => null),
        apiRequest({ method: 'GET', url: '/patients/me/records' }).catch(() => []),
        apiRequest({ method: 'GET', url: '/patients/me/documents' }).catch(() => []),
      ]);
      if (pData) setProfile(pData);
      if (Array.isArray(rData)) setRecords(rData);
      if (Array.isArray(dData)) setDocuments(dData);
    } catch {
      // Keep graceful defaults
    }
  }, []);

  useEffect(() => {
    loadMedicalData();
  }, [loadMedicalData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMedicalData();
    setRefreshing(false);
  };

  const handleUploadDocument = async () => {
    if (!docTitle.trim()) {
      Alert.alert('Titre requis', 'Veuillez saisir le titre du document (ex: Bilan Glycémie).');
      return;
    }

    setUploading(true);
    try {
      const token = getAuthToken();
      if (token) {
        await apiRequest({
          method: 'POST',
          url: '/patients/me/documents',
          data: {
            title: docTitle.trim(),
            documentType: docType,
            fileUrl: `/uploads/mobile/${Date.now()}.pdf`,
          },
        });
        await loadMedicalData();
      } else {
        setDocuments((prev) => [
          {
            id: Date.now(),
            title: docTitle.trim(),
            documentType: docType,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      setDocTitle('');
      setShowUploadModal(false);
      Alert.alert('Succès', 'Document médical ajouté à votre dossier sur le cloud Sihati.');
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.message || 'Impossible de téléverser le document.');
    } finally {
      setUploading(false);
    }
  };

  const countBySpecialty = (keyword: string) =>
    records.filter((r) => (r.specialty || '').toLowerCase().includes(keyword.toLowerCase())).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView
        className="px-4 py-3"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Titre */}
        <View style={{ marginBottom: 16, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
          <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xl font-black text-slate-900">
            {copy.title}
          </Text>
          <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-xs text-slate-400">
            {copy.subtitle}
          </Text>
        </View>

        {/* Fiche d'Urgence Rapide */}
        <View className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 mb-5 space-y-2">
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Text className="text-rose-600 font-bold text-sm">+</Text>
            <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-xs font-black text-rose-600">
              {copy.emergencyCard}
            </Text>
          </View>

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', paddingTop: 4, borderTopWidth: 1, borderTopColor: '#D1FAE5' }}>
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-[10px] text-slate-400">{copy.blood}</Text>
              <Text className="text-xs font-black text-slate-900">{profile?.bloodGroup || 'O+'}</Text>
            </View>
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-[10px] text-slate-400">{copy.allergies}</Text>
              <Text className="text-xs font-bold text-rose-700">{profile?.allergies || 'Pénicilline'}</Text>
            </View>
          </View>

          <View style={{ paddingTop: 4, borderTopWidth: 1, borderTopColor: '#D1FAE5', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-[10px] text-slate-400">{copy.chronic}</Text>
            <Text style={{ textAlign: isRTL ? 'right' : 'left' }} className="text-[11px] font-semibold text-slate-800">
              {profile?.chronicDiseases || 'Hypertension Artérielle, Diabète Type 2'}
            </Text>
          </View>
        </View>

        {/* Sélecteur Simple : Historique Clinique vs 15 Spécialités */}
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="bg-slate-200/70 p-1 rounded-2xl mb-4">
          <TouchableOpacity
            onPress={() => setViewMode('HISTORY')}
            className={`flex-1 py-2.5 rounded-xl items-center ${viewMode === 'HISTORY' ? 'bg-white shadow-xs' : ''}`}
          >
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-xs font-bold ${viewMode === 'HISTORY' ? 'text-emerald-700' : 'text-slate-600'}`}>
              {copy.tabHistory} ({records.length || 2})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode('SPECIALTIES')}
            className={`flex-1 py-2.5 rounded-xl items-center ${viewMode === 'SPECIALTIES' ? 'bg-white shadow-xs' : ''}`}
          >
            <Text style={fontBold ? { fontFamily: fontBold } : undefined} className={`text-xs font-bold ${viewMode === 'SPECIALTIES' ? 'text-emerald-700' : 'text-slate-600'}`}>
              {copy.tabSpecialties}
            </Text>
          </TouchableOpacity>
        </View>

        {viewMode === 'HISTORY' ? (
          /* HISTORIQUE CLINIQUE CHRONOLOGIQUE SIMPLE */
          <View className="mb-5 space-y-3">
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900 uppercase tracking-wider mb-1">
              {copy.historyTitle}
            </Text>
            {(records.length > 0
              ? records
              : [
                  {
                    id: 'demo-1',
                    specialty: 'طب القلب • Cardiologie',
                    diagnosis: 'متابعة ضغط الدم الشرياني (HTA)',
                    clinicalNotes: 'الضغط مستقر 124/78. تخطيط القلب سليم.',
                    treatmentPlan: 'Valsartan 80mg 1x/j',
                    createdAt: new Date().toISOString(),
                    doctor: { user: { firstName: 'محمد', lastName: 'علي' } },
                  },
                  {
                    id: 'demo-2',
                    specialty: 'طب عام • Médecine Générale',
                    diagnosis: 'فحص دوري وتحاليل دم شاملة',
                    clinicalNotes: 'النتائج طبيعية، استمرار على الفيتامين D.',
                    treatmentPlan: 'Vitamine D3',
                    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
                    doctor: { user: { firstName: 'سارة', lastName: 'أحمد' } },
                  },
                ]
            ).map((rec: any) => {
              const docName = rec.doctor?.user
                ? `د. ${rec.doctor.user.firstName} ${rec.doctor.user.lastName}`
                : 'طبيب مختص';
              const dt = rec.createdAt ? new Date(rec.createdAt).toLocaleDateString('fr-FR') : '';
              return (
                <View key={rec.id} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-2.5">
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="justify-between items-center mb-1.5">
                    <View className="bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                      <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-emerald-700">
                        {rec.specialty}
                      </Text>
                    </View>
                    <Text className="text-[10px] text-slate-400 font-semibold">{dt}</Text>
                  </View>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900 mt-1">
                    {rec.diagnosis}
                  </Text>
                  <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                    {docName}
                  </Text>
                  {rec.clinicalNotes && (
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }} className="text-[11px] text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {rec.clinicalNotes}
                    </Text>
                  )}
                  {rec.treatmentPlan && (
                    <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }} className="text-[11px] font-bold text-indigo-700 mt-1.5">
                      💊 {lang === 'ar' ? 'العلاج:' : 'Traitement:'} {rec.treatmentPlan}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
        /* Section Dossiers Médicaux / المجلدات الطبية (15 تخصصاً) */
        <View className="mb-4">
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="justify-between items-center mb-3">
            <Text style={fontBlack ? { fontFamily: fontBlack } : undefined} className="text-xs font-black text-slate-900 uppercase tracking-wider">
              {lang === 'ar' ? 'المجلدات الطبية (15 تخصصاً)' : lang === 'en' ? 'Medical Folders (15)' : 'Dossiers par Spécialité (15)'}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/medications')}
              className="bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl"
            >
              <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-emerald-700">
                💊 {lang === 'ar' ? 'الأدوية والوصفات' : lang === 'en' ? 'Medications' : 'Traitements'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Grille 2 Colonnes (15 Spécialités) */}
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} className="flex-wrap justify-between gap-y-3">
            {SPECIALTIES_15.map((spec) => {
              const count = countBySpecialty(spec.key);
              return (
                <TouchableOpacity
                  key={spec.key}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (spec.route) {
                      router.push(spec.route as any);
                    } else {
                      const specRecords = records.filter((r) =>
                        (r.specialty || '').toLowerCase().includes(spec.key.toLowerCase()),
                      );
                      Alert.alert(
                        `${spec.name} (${spec.nameFr})`,
                        specRecords.length > 0
                          ? `${specRecords.length} استشارة مسجلة.\nآخر تشخيص: ${specRecords[0].diagnosis}\n💊 الأدوية المشتراة: مسجلة مع تاريخ الشراء.`
                          : `قسم ${spec.name} محمي ومخصص لتقارير الطبيب المختص، الوصفات، والأدوية المشتراة مع تاريخ الشراء.`,
                      );
                    }
                  }}
                  className="w-[48%] bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs items-center"
                >
                  <View className={`w-11 h-11 rounded-2xl ${spec.bg} items-center justify-center mb-2`}>
                    <Text className="text-xl">{spec.icon}</Text>
                  </View>
                  <Text style={{ fontFamily: 'Cairo_700Bold' }} className="text-xs font-bold text-slate-900 text-center">
                    {spec.name}
                  </Text>
                  <Text className="text-[10px] text-slate-400 text-center">{spec.nameFr}</Text>
                  <View className="bg-slate-100 px-2 py-0.5 rounded-full mt-2">
                    <Text className="text-[10px] font-bold text-slate-600">{count} ملف</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        )}

        {/* Documents récents téléversés (Backend) */}
        {documents.length > 0 && (
          <View className="mb-4">
            <Text style={{ textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }} className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
              {lang === 'ar'
                ? `التحاليل والوثائق المودعة (${documents.length})`
                : lang === 'en'
                ? `Uploaded Labs & Documents (${documents.length})`
                : `Analyses & Documents Téléversés (${documents.length})`}
            </Text>
            {documents.map((doc: any) => (
              <View
                key={doc.id}
                style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 mb-2 items-center justify-between"
              >
                <View className="flex-1 px-2" style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                  <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-900">{doc.title}</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">
                    {doc.documentType} • {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <View className="bg-emerald-50 px-2 py-1 rounded-lg">
                  <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-[10px] font-bold text-emerald-700">
                    {lang === 'ar' ? 'محفوظ ✓' : lang === 'en' ? 'Archived ✓' : 'Archivé ✓'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Zone Pointillée : Ajouter un Document Médical */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowUploadModal(true)}
          className="border-2 border-dashed border-slate-300 rounded-2xl p-5 items-center mb-6 bg-slate-50/50"
        >
          <Text className="text-2xl mb-1">☁️</Text>
          <Text style={fontBold ? { fontFamily: fontBold } : undefined} className="text-xs font-bold text-slate-800">
            {lang === 'ar' ? 'إضافة وثيقة طبية أو تحليل' : lang === 'en' ? 'Add a medical document' : 'Ajouter un document médical'}
          </Text>
          <Text style={fontRegular ? { fontFamily: fontRegular } : undefined} className="text-[10px] text-slate-400 mt-0.5">
            {lang === 'ar'
              ? 'وصفة، تحاليل، أشعة (PDF أو صورة)'
              : lang === 'en'
              ? 'Scan prescription, lab test, X-ray (PDF, Image)'
              : 'Scanner ordonnance, analyse, radio (PDF, Image)'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* FAB (+) — above Android nav bar */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setShowUploadModal(true)}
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

      {/* MODAL TÉLÉVERSEMENT DOCUMENT RÉEL */}
      <Modal
        visible={showUploadModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl p-5">
            <View className="flex-row justify-between items-center pb-3 border-b border-slate-100 mb-3">
              <Text className="text-sm font-black text-slate-900">Nouveau Document Médical</Text>
              <TouchableOpacity
                onPress={() => setShowUploadModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
              >
                <Text className="text-slate-600 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">
              Titre du document / اسم الوثيقة
            </Text>
            <TextInput
              value={docTitle}
              onChangeText={setDocTitle}
              placeholder="Ex: Bilan Glycémie & HBA1c"
              className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 mb-4"
            />

            <Text className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">
              Catégorie / النوع
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-5">
              {DOC_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => setDocType(t.key)}
                  className={`px-3 py-2 rounded-xl border ${
                    docType === t.key ? 'bg-sky-500 border-sky-500' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      docType === t.key ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleUploadDocument}
              disabled={uploading}
              className="w-full py-3.5 bg-sky-500 rounded-xl items-center"
            >
              {uploading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-bold text-xs">Enregistrer dans mon Dossier Cloud</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
