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
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import {
  FileText,
  Activity,
  Pill,
  FlaskConical,
  HeartPulse,
  Plus,
  X,
  Stethoscope,
  Calendar,
  CheckCircle2,
  Upload,
  Paperclip,
  ExternalLink,
} from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, getCurrentSession, setCurrentSession, uploadDocumentFile } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const RECORD_DOC_TYPES = ['REPORT', 'OTHER'];

const DOC_TYPES: { key: string; ar: string; fr: string; en: string }[] = [
  { key: 'REPORT', ar: 'تقرير طبي', fr: 'Compte-rendu médical', en: 'Medical Report' },
  { key: 'OTHER', ar: 'وثيقة طبية أخرى', fr: 'Autre document', en: 'Other Document' },
];

const COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    vitalsTitle: string;
    blood: string;
    weight: string;
    height: string;
    bmi: string;
    allergies: string;
    chronic: string;
    none: string;
    tabConsults: string;
    tabRx: string;
    tabLabs: string;
    tabSpecs: string;
    emptyConsults: string;
    emptyRx: string;
    emptyLabs: string;
    addDocBtn: string;
    modalTitle: string;
    docTitleLabel: string;
    docTitlePlaceholder: string;
    docTypeLabel: string;
    docNotesLabel: string;
    docNotesPlaceholder: string;
    saveDocBtn: string;
    archived: string;
    treatment: string;
    files: string;
    uploadSuccess: string;
    uploadError: string;
    requiredTitle: string;
  }
> = {
  ar: {
    title: 'الملف الطبي الشامل',
    subtitle: 'بيانات حية متزامنة مع رعايتي • قانون 18-07',
    vitalsTitle: 'المؤشرات الحيوية والبطاقة الطارئة',
    blood: 'الفصيلة',
    weight: 'الوزن',
    height: 'الطول',
    bmi: 'مؤشر الكتلة',
    allergies: 'الحساسية',
    chronic: 'الأمراض المزمنة',
    none: 'لا توجد',
    tabConsults: 'الاستشارات',
    tabRx: 'الوصفات',
    tabLabs: 'الوثائق',
    tabSpecs: 'التخصصات',
    emptyConsults: 'لا توجد استشارات طبية مسجلة بعد.',
    emptyRx: 'لا توجد وصفات طبية مسجلة بعد.',
    emptyLabs: 'لا توجد تقارير أو وثائق طبية مودعة بعد.',
    addDocBtn: 'إضافة تقرير أو وثيقة طبية',
    modalTitle: 'إيداع وثيقة طبية في الملف',
    docTitleLabel: 'عنوان التقرير أو الوثيقة',
    docTitlePlaceholder: 'مثال: تقرير استشفاء أو شهادة طبية',
    docTypeLabel: 'نوع الوثيقة',
    docNotesLabel: 'ملاحظات أو خلاصة النتيجة',
    docNotesPlaceholder: 'مثال: النتيجة طبيعية، الهيموغلوبين 14.2',
    saveDocBtn: 'حفظ في الملف الطبي',
    archived: 'محفوظ',
    treatment: 'العلاج',
    files: 'ملف',
    uploadSuccess: 'تمت إضافة الوثيقة إلى ملفك الطبي بنجاح.',
    uploadError: 'تعذر حفظ الوثيقة.',
    requiredTitle: 'يرجى إدخال عنوان الوثيقة.',
  },
  fr: {
    title: 'Dossier Médical Complet',
    subtitle: 'Données synchronisées en direct • Loi 18-07',
    vitalsTitle: 'Constantes Vitales & Fiche Urgence',
    blood: 'Groupe',
    weight: 'Poids',
    height: 'Taille',
    bmi: 'IMC',
    allergies: 'Allergies',
    chronic: 'Maladies Chroniques',
    none: 'Aucune',
    tabConsults: 'Consultations',
    tabRx: 'Ordonnances',
    tabLabs: 'Documents',
    tabSpecs: 'Spécialités',
    emptyConsults: 'Aucune consultation médicale enregistrée.',
    emptyRx: 'Aucune ordonnance électronique enregistrée.',
    emptyLabs: 'Aucun compte-rendu ou document médical déposé.',
    addDocBtn: 'Ajouter un document médical',
    modalTitle: 'Déposer un document médical',
    docTitleLabel: 'Titre du document médical',
    docTitlePlaceholder: 'Ex: Compte-rendu opératoire ou certificat médical',
    docTypeLabel: 'Type de document',
    docNotesLabel: 'Notes / Résumé',
    docNotesPlaceholder: 'Ex: Résultat normal, CRP 4 mg/L',
    saveDocBtn: 'Enregistrer au dossier',
    archived: 'Archivé',
    treatment: 'Traitement',
    files: 'dossier(s)',
    uploadSuccess: 'Document ajouté à votre dossier médical.',
    uploadError: "Impossible d'ajouter le document.",
    requiredTitle: 'Veuillez saisir un titre.',
  },
  en: {
    title: 'Complete Medical Record',
    subtitle: 'Live synchronized data • Law 18-07',
    vitalsTitle: 'Vital Signs & Emergency Summary',
    blood: 'Blood',
    weight: 'Weight',
    height: 'Height',
    bmi: 'BMI',
    allergies: 'Allergies',
    chronic: 'Chronic Conditions',
    none: 'None',
    tabConsults: 'Consults',
    tabRx: 'Rx',
    tabLabs: 'Documents',
    tabSpecs: 'Specialties',
    emptyConsults: 'No medical consultations recorded yet.',
    emptyRx: 'No electronic prescriptions recorded yet.',
    emptyLabs: 'No medical reports or documents uploaded yet.',
    addDocBtn: 'Upload Medical Document',
    modalTitle: 'Upload Medical Document',
    docTitleLabel: 'Document Title',
    docTitlePlaceholder: 'e.g. Discharge summary or medical certificate',
    docTypeLabel: 'Document Type',
    docNotesLabel: 'Summary / Notes',
    docNotesPlaceholder: 'e.g. Normal range',
    saveDocBtn: 'Save to Medical Record',
    archived: 'Archived',
    treatment: 'Treatment',
    files: 'record(s)',
    uploadSuccess: 'Document saved to your medical record.',
    uploadError: 'Unable to save document.',
    requiredTitle: 'Please enter a title.',
  },
};

export default function MedicalRecordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = COPY[lang];
  const session = getCurrentSession();

  const [profile, setProfile] = useState<any>(session.profile || null);
  const [records, setRecords] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'CONSULTS' | 'RX' | 'LABS'>('CONSULTS');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('REPORT');
  const [docNotes, setDocNotes] = useState('');
  const [pickedFile, setPickedFile] = useState<{ uri: string; name: string; mimeType?: string; size?: number } | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadMedicalData = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [pData, rData, rxData, dData] = await Promise.all([
        apiRequest({ method: 'GET', url: '/patients/me' }).catch(() => null),
        apiRequest({ method: 'GET', url: '/patients/me/records' }).catch(() => []),
        apiRequest({ method: 'GET', url: '/prescriptions/my-prescriptions' }).catch(() => []),
        apiRequest({ method: 'GET', url: '/patients/me/documents' }).catch(() => []),
      ]);

      if (pData) {
        setProfile(pData);
        if (pData.user) setCurrentSession(pData.user, pData);
      }
      setRecords(Array.isArray(rData) ? rData : []);
      setPrescriptions(Array.isArray(rxData) ? rxData : []);
      const allDocs = Array.isArray(dData) ? dData : [];
      setDocuments(allDocs.filter((d: any) => RECORD_DOC_TYPES.includes(d.documentType)));
    } catch {
      // ignore
    } finally {
      setLoading(false);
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

  const handlePickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        const asset = res.assets[0];
        setPickedFile({
          uri: asset.uri,
          name: asset.name || 'document.pdf',
          mimeType: asset.mimeType || 'application/pdf',
          size: asset.size,
        });
        if (!docTitle.trim() && asset.name) {
          setDocTitle(asset.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch {
      Alert.alert('Erreur', copy.uploadError);
    }
  };

  const handleUploadDoc = async () => {
    if (!docTitle.trim()) {
      Alert.alert('Info', copy.requiredTitle);
      return;
    }
    setUploading(true);
    try {
      if (pickedFile) {
        const formData = new FormData();
        formData.append('file', {
          uri: pickedFile.uri,
          name: pickedFile.name,
          type: pickedFile.mimeType || 'application/pdf',
        } as any);
        formData.append('title', docTitle.trim());
        formData.append('documentType', docType);
        if (docNotes.trim()) formData.append('notes', docNotes.trim());
        await uploadDocumentFile('/patients/me/documents/upload', formData);
      } else {
        await apiRequest({
          method: 'POST',
          url: '/patients/me/documents',
          data: {
            title: docTitle.trim(),
            documentType: docType,
            notes: docNotes.trim() || undefined,
            uploadedBy: 'PATIENT',
          },
        });
      }
      setDocTitle('');
      setDocNotes('');
      setPickedFile(null);
      setShowUploadModal(false);
      await loadMedicalData();
      Alert.alert('✓', copy.uploadSuccess);
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || err?.message || copy.uploadError);
    } finally {
      setUploading(false);
    }
  };

  const weight = Number(profile?.weightKg) || 0;
  const heightM = (Number(profile?.heightCm) || 0) / 100;
  const bmi = weight > 0 && heightM > 0 ? (weight / (heightM * heightM)).toFixed(1) : '—';

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Institutional Emerald Header */}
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
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.title}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#A7F3D0', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.subtitle}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowUploadModal(true)}
            style={{
              backgroundColor: '#10B981',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 12,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Plus color="#FFFFFF" size={15} />
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'إضافة' : lang === 'en' ? 'Add' : 'Ajouter'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {/* Vitals & Emergency Card */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#D1FAE5',
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <HeartPulse color="#059669" size={16} />
            <Text style={{ fontSize: 13, fontWeight: '900', color: '#064E3B', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.vitalsTitle}
            </Text>
          </View>

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8, marginBottom: 12 }}>
            {[
              { label: copy.blood, value: profile?.bloodGroup || 'O+', color: '#DC2626' },
              { label: copy.weight, value: weight ? `${weight} kg` : '—', color: '#0F172A' },
              { label: copy.height, value: profile?.heightCm ? `${profile.heightCm} cm` : '—', color: '#0F172A' },
              { label: copy.bmi, value: bmi, color: '#059669' },
            ].map((stat, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  backgroundColor: '#F8FAFC',
                  borderRadius: 12,
                  paddingVertical: 8,
                  paddingHorizontal: 6,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                }}
              >
                <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                  {stat.label}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '900', color: stat.color, marginTop: 2 }}>
                  {stat.value}
                </Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.allergies}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#BE123C', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {profile?.allergies || copy.none}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ fontSize: 10, color: '#64748B', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                {copy.chronic}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {profile?.chronicDiseases || copy.none}
              </Text>
            </View>
          </View>
        </View>

        {/* زر العلاج الذاتي السريع */}
        <TouchableOpacity
          onPress={() => router.push('/self-care' as any)}
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: 16,
            padding: 13,
            borderWidth: 1,
            borderColor: '#FDE68A',
            marginBottom: 14,
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <View style={{ flex: 1, flexShrink: 1, flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
            <Pill color="#D97706" size={18} />
            <Text style={{ flex: 1, flexShrink: 1, fontSize: 12, fontWeight: '800', color: '#92400E', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              العلاج الذاتي (مكملات، فيتامينات وأدوية بدون وصفة)
            </Text>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '900', color: '#D97706', flexShrink: 0 }}>فتح ←</Text>
        </TouchableOpacity>

        {/* مخطط بياني كل 6 أشهر بالذكاء الاصطناعي (تحسن أو تدهور) */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#A7F3D0',
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Text style={{ flex: 1, flexShrink: 1, fontSize: 13, fontWeight: '900', color: '#064E3B', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              📊 ملخص الذكاء الاصطناعي كل 6 أشهر
            </Text>
            <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, borderWidth: 1, borderColor: '#6EE7B7', flexShrink: 0 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: '#059669' }}>تحسن +20% ↗</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: '#475569', textAlign: isRTL ? 'right' : 'left', marginBottom: 12 }}>
            تطور المؤشر الصحي العام خلال آخر 6 أشهر (انتظام الضغط والالتزام بالعلاج):
          </Text>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', justifyContent: 'space-between', height: 96, paddingHorizontal: 6, backgroundColor: '#F8FAFC', borderRadius: 14, paddingTop: 12, paddingBottom: 8 }}>
            {[
              { m: 'جوان', v: 68, color: '#F59E0B' },
              { m: 'جويلية', v: 72, color: '#F59E0B' },
              { m: 'أوت', v: 75, color: '#10B981' },
              { m: 'سبتمبر', v: 79, color: '#10B981' },
              { m: 'أكتوبر', v: 84, color: '#059669' },
              { m: 'نوفمبر', v: 88, color: '#047857' },
            ].map((bar) => (
              <View key={bar.m} style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: '#0F172A', marginBottom: 3 }}>{bar.v}%</Text>
                <View style={{ width: 20, height: Math.round(bar.v * 0.6), backgroundColor: bar.color, borderRadius: 6 }} />
                <Text style={{ fontSize: 9, color: '#64748B', marginTop: 4 }}>{bar.m}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Données Cliniques: جهات الاتصال الطارئة + أمراض سابقة + وراثية + جداول */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            marginBottom: 14,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            المعلومات الشخصية و Données Cliniques
          </Text>

          <View style={{ backgroundColor: '#FEF2F2', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#FECACA' }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#991B1B', textAlign: 'right' }}>
              📞 جهات الاتصال الطارئة:
            </Text>
            <Text style={{ fontSize: 11, color: '#7F1D1D', textAlign: 'right', marginTop: 2 }}>
              فاطمة بن علي (الأم): 0661 12 34 56 • أحمد بن علي (الأخ): 0550 98 76 54
            </Text>
          </View>

          <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', textAlign: 'right' }}>أمراض سابقة</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A', textAlign: 'right', marginTop: 2 }}>
                التهاب اللوزتين (2018)
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', textAlign: 'right' }}>أمراض وراثية</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A', textAlign: 'right', marginTop: 2 }}>
                ضغط الدم (عائلي)
              </Text>
            </View>
          </View>

          {/* سجل الأدوية */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A', textAlign: 'right', marginBottom: 6 }}>
              💊 سجل الأدوية
            </Text>
            <View style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
              <View style={{ flexDirection: 'row-reverse', backgroundColor: '#F1F5F9', paddingVertical: 6 }}>
                {['تاريخ', 'تخصص', 'مدة', 'كمية', 'اسم الدواء'].map((h) => (
                  <Text key={h} style={{ flex: 1, fontSize: 10, fontWeight: '800', color: '#334155', textAlign: 'center' }}>{h}</Text>
                ))}
              </View>
              <View style={{ flexDirection: 'row-reverse', backgroundColor: '#FFFFFF', paddingVertical: 7, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
                {['11 أوت 2026', 'كارديو', '15 يوم', '2 علب', 'TAREG 80'].map((c, idx) => (
                  <Text key={idx} style={{ flex: 1, fontSize: 10, color: '#0F172A', textAlign: 'center', fontWeight: idx === 4 ? '800' : '500' }}>{c}</Text>
                ))}
              </View>
            </View>
          </View>

          {/* سجل التحاليل */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A', textAlign: 'right', marginBottom: 6 }}>
              🧪 سجل التحاليل
            </Text>
            <View style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
              <View style={{ flexDirection: 'row-reverse', backgroundColor: '#F1F5F9', paddingVertical: 6 }}>
                {['تاريخ', 'تخصص', 'ملاحظة', 'تحليل'].map((h) => (
                  <Text key={h} style={{ flex: 1, fontSize: 10, fontWeight: '800', color: '#334155', textAlign: 'center' }}>{h}</Text>
                ))}
              </View>
              <View style={{ flexDirection: 'row-reverse', backgroundColor: '#FFFFFF', paddingVertical: 7, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
                {['11 أوت 2026', 'كارديو', 'جيد', 'Bilan Lipidique'].map((c, idx) => (
                  <Text key={idx} style={{ flex: 1, fontSize: 10, color: '#0F172A', textAlign: 'center', fontWeight: idx === 3 ? '800' : '500' }}>{c}</Text>
                ))}
              </View>
            </View>
          </View>

          {/* مواعيد آخر 6 أشهر من عند جميع الأطباء مع ملاحظة الطبيب */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A', textAlign: 'right', marginBottom: 6 }}>
              📅 مواعيد آخر 6 أشهر (جميع الأطباء)
            </Text>
            <View style={{ backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#E2E8F0', gap: 6 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#0F172A', textAlign: 'right' }}>
                • Dr. Bouattoura H.N (أمراض القلب) — 11 أوت 2026
              </Text>
              <Text style={{ fontSize: 10, color: '#047857', textAlign: 'right' }}>
                ملاحظة الطبيب: ضغط الدم مستقر، الاستمرار على TAREG 80mg وتقليل الملح.
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#0F172A', textAlign: 'right', marginTop: 4 }}>
                • Dr. محمد علي (طب عام) — 15 جوان 2026
              </Text>
              <Text style={{ fontSize: 10, color: '#047857', textAlign: 'right' }}>
                ملاحظة الطبيب: فحص دوري شامل سليم، متابعة فيتامين D.
              </Text>
            </View>
          </View>
        </View>

        {/* 3 Tabs Selector */}
        <View
          style={{
            flexDirection: isRTL ? 'row-reverse' : 'row',
            backgroundColor: '#E2E8F0',
            padding: 4,
            borderRadius: 16,
            marginBottom: 14,
            gap: 4,
          }}
        >
          {(
            [
              { key: 'CONSULTS', label: `${copy.tabConsults} (${records.length})`, Icon: Stethoscope },
              { key: 'RX', label: `${copy.tabRx} (${prescriptions.length})`, Icon: Pill },
              { key: 'LABS', label: `${copy.tabLabs} (${documents.length})`, Icon: FlaskConical },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  paddingHorizontal: 4,
                  borderRadius: 12,
                  backgroundColor: active ? '#FFFFFF' : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}
              >
                <tab.Icon color={active ? '#059669' : '#64748B'} size={14} />
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 10,
                    fontWeight: '800',
                    color: active ? '#064E3B' : '#64748B',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#059669" />
          </View>
        ) : activeTab === 'CONSULTS' ? (
          records.length === 0 ? (
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Activity color="#94A3B8" size={28} />
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.emptyConsults}
              </Text>
            </View>
          ) : (
            records.map((rec: any) => {
              const docName = rec.doctor?.user
                ? `Dr. ${rec.doctor.user.firstName} ${rec.doctor.user.lastName}`
                : 'Reayati';
              const dt = rec.createdAt ? new Date(rec.createdAt).toLocaleDateString('fr-FR') : '';
              return (
                <View
                  key={rec.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 18,
                    padding: 15,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                    marginBottom: 10,
                  }}
                >
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, borderWidth: 1, borderColor: '#A7F3D0' }}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                        {rec.specialty || 'Consultation'}
                      </Text>
                    </View>
                    <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
                      <Calendar color="#94A3B8" size={12} />
                      <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600' }}>{dt}</Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                    {rec.diagnosis}
                  </Text>
                  <Text style={{ fontSize: 11, color: '#059669', fontWeight: '700', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {docName}
                  </Text>

                  {rec.clinicalNotes ? (
                    <Text style={{ fontSize: 12, color: '#475569', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, marginTop: 8, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                      {rec.clinicalNotes}
                    </Text>
                  ) : null}
                  {rec.treatmentPlan ? (
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#1D4ED8', marginTop: 8, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {copy.treatment}: {rec.treatmentPlan}
                    </Text>
                  ) : null}
                </View>
              );
            })
          )
        ) : activeTab === 'RX' ? (
          prescriptions.length === 0 ? (
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Pill color="#94A3B8" size={28} />
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.emptyRx}
              </Text>
            </View>
          ) : (
            prescriptions.map((rx: any, idx: number) => (
              <View
                key={`rx-${rx.id ?? idx}`}
                style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 15, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 10 }}
              >
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    Dr. {rx.doctor?.user?.firstName || ''} {rx.doctor?.user?.lastName || ''}
                  </Text>
                  <Text style={{ fontSize: 10, color: '#64748B' }}>
                    {rx.createdAt ? new Date(rx.createdAt).toLocaleDateString('fr-FR') : ''}
                  </Text>
                </View>
                {(rx.items || []).map((item: any, j: number) => (
                  <View key={`item-${j}`} style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F1F5F9', alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {item.medication?.brandName || item.customMedicationName || item.medicationName || item.name}
                    </Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                      {[item.dosageInstructions || item.dosage, item.frequency, item.duration].filter(Boolean).join(' • ')}
                    </Text>
                  </View>
                ))}
              </View>
            ))
          )
        ) : activeTab === 'LABS' ? (
          <View>
            <TouchableOpacity
              onPress={() => setShowUploadModal(true)}
              style={{
                backgroundColor: '#ECFDF5',
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: '#10B981',
                borderRadius: 16,
                padding: 14,
                marginBottom: 12,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Upload color="#059669" size={16} />
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.addDocBtn}
              </Text>
            </TouchableOpacity>

            {documents.length === 0 ? (
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
                <FlaskConical color="#94A3B8" size={28} />
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.emptyLabs}
                </Text>
              </View>
            ) : (
              documents.map((doc: any) => (
                <View
                  key={doc.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 18,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                    marginBottom: 10,
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {doc.title}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>
                      {doc.documentType} • {doc.uploadedBy || 'LAB'} • {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('fr-FR') : ''}
                    </Text>
                    {doc.notes ? (
                      <Text style={{ fontSize: 11, color: '#475569', marginTop: 4, textAlign: isRTL ? 'right' : 'left' }}>
                        {doc.notes}
                      </Text>
                    ) : null}
                  </View>
                  <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end', gap: 6 }}>
                    <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 color="#059669" size={12} />
                      <Text style={{ fontSize: 10, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                        {copy.archived}
                      </Text>
                    </View>
                    {doc.fileUrl ? (
                      <TouchableOpacity
                        onPress={() => Linking.openURL(`${API_URL}${doc.fileUrl}`)}
                        style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4, backgroundColor: '#F0F9FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#BAE6FD' }}
                      >
                        <ExternalLink color="#0369A1" size={11} />
                        <Text style={{ fontSize: 10, fontWeight: '800', color: '#0369A1', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                          {lang === 'ar' ? 'فتح الملف' : lang === 'en' ? 'Open File' : 'Ouvrir'}
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* Upload Document Modal */}
      <Modal visible={showUploadModal} animationType="slide" transparent onRequestClose={() => setShowUploadModal(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {copy.modalTitle}
              </Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)} style={{ padding: 4 }}>
                <X color="#64748B" size={18} />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.docTitleLabel}
            </Text>
            <TextInput
              value={docTitle}
              onChangeText={setDocTitle}
              placeholder={copy.docTitlePlaceholder}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 12, textAlign: isRTL ? 'right' : 'left' }}
            />

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.docTypeLabel}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {DOC_TYPES.map((dt) => (
                <TouchableOpacity
                  key={dt.key}
                  onPress={() => setDocType(dt.key)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    borderRadius: 10,
                    backgroundColor: docType === dt.key ? '#059669' : '#F1F5F9',
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: docType === dt.key ? '#FFFFFF' : '#475569', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {lang === 'ar' ? dt.ar : lang === 'en' ? dt.en : dt.fr}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.docNotesLabel}
            </Text>
            <TextInput
              value={docNotes}
              onChangeText={setDocNotes}
              placeholder={copy.docNotesPlaceholder}
              multiline
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 12, minHeight: 64, textAlign: isRTL ? 'right' : 'left' }}
            />

            <TouchableOpacity
              onPress={handlePickFile}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: pickedFile ? '#10B981' : '#94A3B8',
                backgroundColor: pickedFile ? '#ECFDF5' : '#F8FAFC',
                borderRadius: 12,
                paddingVertical: 12,
                paddingHorizontal: 12,
                marginBottom: 16,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Paperclip color={pickedFile ? '#059669' : '#475569'} size={16} />
              <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: pickedFile ? '#065F46' : '#334155', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {pickedFile
                  ? `${pickedFile.name}${pickedFile.size ? ` (${Math.round(pickedFile.size / 1024)} KB)` : ''}`
                  : lang === 'ar'
                  ? 'اختر ملف حقيقي (PDF أو صورة)'
                  : lang === 'en'
                  ? 'Choose file (PDF or Image)'
                  : 'Choisir un fichier (PDF ou Image)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleUploadDoc}
              disabled={uploading}
              style={{ backgroundColor: '#059669', paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}
            >
              {uploading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.saveDocBtn}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
