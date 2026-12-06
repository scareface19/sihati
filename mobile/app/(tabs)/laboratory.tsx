import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import {
  FlaskConical,
  ScanLine,
  FileText,
  Plus,
  X,
  CheckCircle2,
  Calendar,
  Upload,
  Paperclip,
  ExternalLink,
  Sparkles,
} from 'lucide-react-native';
import { API_URL, apiRequest, getAuthToken, uploadDocumentFile } from '../../services/api';
import { useMobileLanguage, type MobileLang } from '../../services/i18n';

const LAB_DOC_TYPES = ['LAB_RESULT', 'XRAY', 'SCANNER'];

const DOC_TYPES = [
  { key: 'ALL', ar: 'الكل', fr: 'Tout', en: 'All' },
  { key: 'LAB_RESULT', ar: 'تحاليل مخبرية', fr: 'Analyses Labo', en: 'Lab Results' },
  { key: 'XRAY', ar: 'أشعة سينية', fr: 'Radios', en: 'X-Rays' },
  { key: 'SCANNER', ar: 'سكانير / IRM', fr: 'Scanner / IRM', en: 'CT / MRI' },
];

const COPY: Record<
  MobileLang,
  {
    title: string;
    subtitle: string;
    addBtn: string;
    empty: string;
    archived: string;
    modalTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    typeLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveBtn: string;
    requiredTitle: string;
    successMsg: string;
    errMsg: string;
    sourceLab: string;
    sourceDoc: string;
    sourcePat: string;
  }
> = {
  ar: {
    title: 'المخبر والتحاليل والأشعة',
    subtitle: 'نتائج التحاليل الطبية والأشعة المودعة في ملفك',
    addBtn: 'إضافة',
    empty: 'لا توجد تحاليل أو أشعة مطابقة لهذا الفلتر.',
    archived: 'محفوظ',
    modalTitle: 'إيداع نتيجة تحليل أو أشعة',
    titleLabel: 'عنوان التحليل أو الأشعة',
    titlePlaceholder: 'مثال: تحليل دم NFS أو أشعة صدر',
    typeLabel: 'التصنيف',
    notesLabel: 'النتائج أو الملاحظات',
    notesPlaceholder: 'مثال: CRP 4 mg/L - نتيجة طبيعية',
    saveBtn: 'حفظ في الملف',
    requiredTitle: 'يرجى إدخال عنوان التحليل أو الأشعة.',
    successMsg: 'تمت إضافة التحليل/الأشعة بنجاح.',
    errMsg: 'تعذر حفظ الوثيقة.',
    sourceLab: 'مخبر التحاليل',
    sourceDoc: 'الطبيب',
    sourcePat: 'المريض',
  },
  fr: {
    title: 'Laboratoire & Radiologie',
    subtitle: 'Vos analyses biologiques, radios, scanners et IRM',
    addBtn: 'Ajouter',
    empty: 'Aucune analyse ou radiographie dans cette catégorie.',
    archived: 'Archivé',
    modalTitle: 'Déposer une analyse ou radio',
    titleLabel: "Titre de l'examen",
    titlePlaceholder: 'Ex: Bilan NFS ou Radio thoracique',
    typeLabel: 'Catégorie',
    notesLabel: 'Résultats / Observations',
    notesPlaceholder: 'Ex: CRP 4 mg/L - Résultat normal',
    saveBtn: 'Enregistrer au dossier',
    requiredTitle: "Veuillez saisir le titre de l'examen.",
    successMsg: 'Examen enregistré dans votre dossier.',
    errMsg: "Impossible d'enregistrer le document.",
    sourceLab: 'Laboratoire',
    sourceDoc: 'Médecin',
    sourcePat: 'Patient',
  },
  en: {
    title: 'Laboratory & Radiology',
    subtitle: 'Your lab results, X-rays, CT scans, and MRIs',
    addBtn: 'Add',
    empty: 'No lab results or imaging in this category.',
    archived: 'Archived',
    modalTitle: 'Upload Lab Result or X-Ray',
    titleLabel: 'Exam Title',
    titlePlaceholder: 'e.g. Complete Blood Count or Chest X-Ray',
    typeLabel: 'Category',
    notesLabel: 'Results / Notes',
    notesPlaceholder: 'e.g. Normal values',
    saveBtn: 'Save to Record',
    requiredTitle: 'Please enter an exam title.',
    successMsg: 'Exam saved to your medical record.',
    errMsg: 'Unable to save document.',
    sourceLab: 'Laboratory',
    sourceDoc: 'Doctor',
    sourcePat: 'Patient',
  },
};

export default function LaboratoryScreen() {
  const insets = useSafeAreaInsets();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = COPY[lang];

  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState('ALL');

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('LAB_RESULT');
  const [notes, setNotes] = useState('');
  const [pickedFile, setPickedFile] = useState<{ uri: string; name: string; mimeType?: string; size?: number } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadDocuments = useCallback(async () => {
    if (!getAuthToken()) {
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest({ method: 'GET', url: '/patients/me/documents' });
      const list = Array.isArray(res) ? res : [];
      setDocuments(list.filter((d: any) => LAB_DOC_TYPES.includes(d.documentType)));
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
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
        if (!title.trim() && asset.name) {
          setTitle(asset.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch {
      Alert.alert('Erreur', copy.errMsg);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Info', copy.requiredTitle);
      return;
    }
    setSaving(true);
    try {
      if (pickedFile) {
        const formData = new FormData();
        formData.append('file', {
          uri: pickedFile.uri,
          name: pickedFile.name,
          type: pickedFile.mimeType || 'application/pdf',
        } as any);
        formData.append('title', title.trim());
        formData.append('documentType', docType);
        if (notes.trim()) formData.append('notes', notes.trim());
        await uploadDocumentFile('/patients/me/documents/upload', formData);
      } else {
        await apiRequest({
          method: 'POST',
          url: '/patients/me/documents',
          data: {
            title: title.trim(),
            documentType: docType,
            notes: notes.trim() || undefined,
            uploadedBy: 'PATIENT',
          },
        });
      }
      setTitle('');
      setNotes('');
      setPickedFile(null);
      setShowModal(false);
      await loadDocuments();
      Alert.alert('✓', copy.successMsg);
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || err?.message || copy.errMsg);
    } finally {
      setSaving(false);
    }
  };

  const filtered = documents.filter((d) => filterType === 'ALL' || d.documentType === filterType);

  const getTypeIcon = (type: string) => {
    if (type === 'XRAY' || type === 'SCANNER') return ScanLine;
    if (type === 'REPORT') return FileText;
    return FlaskConical;
  };

  const getSourceLabel = (src?: string) => {
    if (src === 'LAB' || src === 'LABORATORY') return copy.sourceLab;
    if (src === 'DOCTOR') return copy.sourceDoc;
    return copy.sourcePat;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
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
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#FFFFFF', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
              {copy.title}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#A7F3D0', marginTop: 2, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.subtitle}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={{
              backgroundColor: '#10B981',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 12,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Plus color="#FFFFFF" size={15} />
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.addBtn}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8 }}>
          {DOC_TYPES.map((dt) => {
            const active = filterType === dt.key;
            return (
              <TouchableOpacity
                key={dt.key}
                onPress={() => setFilterType(dt.key)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 10,
                  backgroundColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.14)',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: active ? '#064E3B' : '#D1FAE5',
                    ...(fontBold ? { fontFamily: fontBold } : {}),
                  }}
                >
                  {lang === 'ar' ? dt.ar : lang === 'en' ? dt.en : dt.fr}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Documents List */}
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
      >
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#059669" />
          </View>
        ) : filtered.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <FlaskConical color="#94A3B8" size={32} />
            <Text style={{ fontSize: 12, color: '#64748B', marginTop: 10, textAlign: 'center', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.empty}
            </Text>
            <TouchableOpacity
              onPress={() => setShowModal(true)}
              style={{
                marginTop: 14,
                backgroundColor: '#ECFDF5',
                borderWidth: 1,
                borderColor: '#10B981',
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 12,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Upload color="#059669" size={14} />
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {copy.modalTitle}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((doc: any) => {
            const IconComp = getTypeIcon(doc.documentType);
            const dt = doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('fr-FR') : '';
            return (
              <View
                key={doc.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 18,
                  padding: 15,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  marginBottom: 10,
                }}
              >
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' }}>
                      <IconComp color="#059669" size={18} />
                    </View>
                    <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                      <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', textAlign: isRTL ? 'right' : 'left', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                        {doc.title}
                      </Text>
                      <Text style={{ fontSize: 10, color: '#059669', fontWeight: '700', marginTop: 2, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                        {getSourceLabel(doc.uploadedBy)} • {doc.documentType}
                      </Text>
                    </View>
                  </View>

                  <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <CheckCircle2 color="#059669" size={12} />
                    <Text style={{ fontSize: 10, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                      {copy.archived}
                    </Text>
                  </View>
                </View>

                {doc.notes ? (
                  <Text style={{ fontSize: 12, color: '#334155', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
                    {doc.notes}
                  </Text>
                ) : null}

                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
                    <Calendar color="#94A3B8" size={12} />
                    <Text style={{ fontSize: 10, color: '#64748B' }}>{dt}</Text>
                  </View>
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
                    <TouchableOpacity
                      onPress={async () => {
                        try {
                          const res = await apiRequest({
                            method: 'POST',
                            url: '/ai/explain-document',
                            data: { title: doc.title, documentType: doc.documentType, notes: doc.notes },
                          });
                          Alert.alert(
                            lang === 'ar' ? 'تحليل رعايتي AI' : 'Analyse REAYATI AI',
                            lang === 'ar' ? res.explanationAr : lang === 'en' ? res.explanationEn : res.explanationFr,
                          );
                        } catch {
                          Alert.alert('Info', copy.errMsg);
                        }
                      }}
                      style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#A7F3D0' }}
                    >
                      <Sparkles color="#059669" size={11} />
                      <Text style={{ fontSize: 10, fontWeight: '800', color: '#065F46', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                        {lang === 'ar' ? 'شرح AI' : 'IA'}
                      </Text>
                    </TouchableOpacity>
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
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Upload Modal */}
      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {copy.modalTitle}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)} style={{ padding: 4 }}>
                <X color="#64748B" size={18} />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.titleLabel}
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={copy.titlePlaceholder}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 12, textAlign: isRTL ? 'right' : 'left' }}
            />

            <Text style={{ fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 6, textAlign: isRTL ? 'right' : 'left', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {copy.typeLabel}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {DOC_TYPES.filter((d) => d.key !== 'ALL').map((dt) => (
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
              {copy.notesLabel}
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={copy.notesPlaceholder}
              multiline
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 12, minHeight: 60, textAlign: isRTL ? 'right' : 'left' }}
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
              onPress={handleSave}
              disabled={saving}
              style={{ backgroundColor: '#059669', paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                  {copy.saveBtn}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
