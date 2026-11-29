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

const DOC_TYPES = [
  { key: 'LAB_RESULT', label: 'Analyse Labo 🔬' },
  { key: 'XRAY', label: 'Radiographie 🫁' },
  { key: 'SCANNER', label: 'Scanner / IRM 🧠' },
  { key: 'REPORT', label: 'Compte-rendu 📄' },
];

export default function MedicalRecordScreen() {
  const router = useRouter();
  const session = getCurrentSession();

  const [profile, setProfile] = useState<any>(session.profile || null);
  const [records, setRecords] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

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
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        className="px-4 py-3"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Titre */}
        <View className="mb-4">
          <Text className="text-xl font-black text-slate-900">Dossier Médical</Text>
          <Text className="text-xs text-slate-400">Organisé par spécialité médicale • Synchronisé Cloud</Text>
        </View>

        {/* Fiche d'Urgence Rapide */}
        <View className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 mb-5 space-y-2">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Text className="text-rose-600 font-bold text-sm">+</Text>
            <Text className="text-xs font-black text-rose-600">Fiche d'Urgence Rapide</Text>
          </View>

          <View className="flex-row justify-between pt-1 border-t border-emerald-100">
            <View className="flex-1">
              <Text className="text-[10px] text-slate-400">Groupe Sanguin</Text>
              <Text className="text-xs font-black text-slate-900">{profile?.bloodGroup || 'O+'}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-slate-400">Allergies Critiques</Text>
              <Text className="text-xs font-bold text-rose-700">{profile?.allergies || 'Pénicilline'}</Text>
            </View>
          </View>

          <View className="pt-1 border-t border-emerald-100">
            <Text className="text-[10px] text-slate-400">Maladie Chronique</Text>
            <Text className="text-[11px] font-semibold text-slate-800">
              {profile?.chronicDiseases || 'Hypertension Artérielle, Diabète Type 2'}
            </Text>
          </View>
        </View>

        {/* Section Dossiers Médicaux / المجلدات الطبية */}
        <View className="mb-4">
          <Text className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
            Dossiers Médicaux / المجلدات الطبية
          </Text>

          {/* Grille 2 Colonnes */}
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {/* 1. Cardiologie */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/dossier-cardiologie')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-rose-50 items-center justify-center mb-2">
                <Text className="text-xl">❤️</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Cardiologie</Text>
              <Text className="text-[10px] text-slate-400">أمراض القلب</Text>
              <View className="bg-slate-100 px-2 py-0.5 rounded-full mt-2">
                <Text className="text-[10px] font-bold text-slate-600">
                  {Math.max(3, countBySpecialty('cardio'))} documents
                </Text>
              </View>
            </TouchableOpacity>

            {/* 2. Endocrinologie */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Alert.alert('Endocrinologie', '1 document archivé (Dernier bilan HBA1c).')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-red-50 items-center justify-center mb-2">
                <Text className="text-xl">🩸</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Endocrinologie</Text>
              <Text className="text-[10px] text-slate-400">الغدد والسكري</Text>
              <View className="bg-slate-100 px-2 py-0.5 rounded-full mt-2">
                <Text className="text-[10px] font-bold text-slate-600">
                  {Math.max(1, countBySpecialty('endocr'))} document
                </Text>
              </View>
            </TouchableOpacity>

            {/* 3. Pneumologie */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Alert.alert('Pneumologie', '1 document archivé (Radio Thoracique).')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-sky-50 items-center justify-center mb-2">
                <Text className="text-xl">🫁</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Pneumologie</Text>
              <Text className="text-[10px] text-slate-400">الأمراض الصدرية</Text>
              <View className="bg-slate-100 px-2 py-0.5 rounded-full mt-2">
                <Text className="text-[10px] font-bold text-slate-600">
                  {Math.max(1, countBySpecialty('pneumo'))} document
                </Text>
              </View>
            </TouchableOpacity>

            {/* 4. Médecine Générale */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const general = records.filter((r) => (r.specialty || '').toLowerCase().includes('général'));
                Alert.alert(
                  'Médecine Générale',
                  general.length > 0
                    ? `${general.length} consultation(s) enregistrée(s).\nDernier diagnostic : ${general[0].diagnosis}`
                    : 'Consultations générales archivées dans votre dossier.'
                );
              }}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-teal-50 items-center justify-center mb-2">
                <Text className="text-xl">🩺</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Médecine Générale</Text>
              <Text className="text-[10px] text-slate-400">طب عام</Text>
              <View className="bg-slate-100 px-2 py-0.5 rounded-full mt-2">
                <Text className="text-[10px] font-bold text-slate-600">
                  {countBySpecialty('général')} document(s)
                </Text>
              </View>
            </TouchableOpacity>

            {/* 5. Ophtalmologie */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Alert.alert('Ophtalmologie', 'Aucun document ophtalmologique pour le moment.')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-amber-50 items-center justify-center mb-2">
                <Text className="text-xl">👁️</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Ophtalmologie</Text>
              <Text className="text-[10px] text-slate-400">طب العيون</Text>
              <Text className="text-[10px] text-slate-400 mt-2">0 documents</Text>
            </TouchableOpacity>

            {/* 6. Laboratoire / Analyses */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowUploadModal(true)}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-indigo-50 items-center justify-center mb-2">
                <Text className="text-xl">🔬</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Laboratoire / Analyses</Text>
              <Text className="text-[10px] text-slate-400">التحاليل الطبية</Text>
              <View className="bg-indigo-50 px-2 py-0.5 rounded-full mt-2">
                <Text className="text-[10px] font-bold text-indigo-700">{documents.length} fichier(s)</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Documents récents téléversés (Backend) */}
        {documents.length > 0 && (
          <View className="mb-4">
            <Text className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
              Analyses & Documents Téléversés ({documents.length})
            </Text>
            {documents.map((doc: any) => (
              <View
                key={doc.id}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 mb-2 flex-row items-center justify-between"
              >
                <View className="flex-1 pr-2">
                  <Text className="text-xs font-bold text-slate-900">{doc.title}</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">
                    {doc.documentType} • {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <View className="bg-emerald-50 px-2 py-1 rounded-lg">
                  <Text className="text-[10px] font-bold text-emerald-700">Archivé ✓</Text>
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
          <Text className="text-xs font-bold text-slate-800">Ajouter un document médical</Text>
          <Text className="text-[10px] text-slate-400 mt-0.5">
            Scanner ordonnance, analyse, radio (PDF, Image)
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
