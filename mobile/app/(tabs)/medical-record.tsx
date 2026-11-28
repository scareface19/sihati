import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function MedicalRecordScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
        {/* Titre */}
        <View className="mb-4">
          <Text className="text-xl font-black text-slate-900">Dossier Médical</Text>
          <Text className="text-xs text-slate-400">Organisé par spécialité médicale</Text>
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
              <Text className="text-xs font-black text-slate-900">O +</Text>
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-slate-400">Allergies Critiques</Text>
              <Text className="text-xs font-bold text-rose-700">Pénicilline</Text>
            </View>
          </View>

          <View className="pt-1 border-t border-emerald-100">
            <Text className="text-[10px] text-slate-400">Maladie Chronique</Text>
            <Text className="text-[11px] font-semibold text-slate-800">
              Hypertension Artérielle, Diabète Type 2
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
            {/* 1. Cardiologie (Cliquable -> Ouvre Sous-Dossier Screen 6) */}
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
                <Text className="text-[10px] font-bold text-slate-600">3 documents</Text>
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
                <Text className="text-[10px] font-bold text-slate-600">1 document</Text>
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
                <Text className="text-[10px] font-bold text-slate-600">1 document</Text>
              </View>
            </TouchableOpacity>

            {/* 4. Médecine Générale */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Alert.alert('Médecine Générale', 'Aucun document pour le moment.')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-teal-50 items-center justify-center mb-2">
                <Text className="text-xl">🩺</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Médecine Générale</Text>
              <Text className="text-[10px] text-slate-400">طب عام</Text>
              <Text className="text-[10px] text-slate-400 mt-2">0 documents</Text>
            </TouchableOpacity>

            {/* 5. Ophtalmologie */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Alert.alert('Ophtalmologie', 'Aucun document pour le moment.')}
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
              onPress={() => Alert.alert('Laboratoire', 'Aucun document pour le moment.')}
              className="w-[48%] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs items-center"
            >
              <View className="w-11 h-11 rounded-2xl bg-indigo-50 items-center justify-center mb-2">
                <Text className="text-xl">🔬</Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">Laboratoire / Analyses</Text>
              <Text className="text-[10px] text-slate-400">التحاليل الطبية</Text>
              <Text className="text-[10px] text-slate-400 mt-2">0 documents</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Zone Pointillée : Ajouter un Document Médical */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert(
              'Ajouter un document',
              'Choisissez le mode d’importation :',
              [
                { text: 'Annuler', style: 'cancel' },
                { text: '📷 Scanner avec l’appareil photo', onPress: () => Alert.alert('Succès', 'Document numérisé avec succès.') },
                { text: '📁 Importer un fichier PDF/Image', onPress: () => Alert.alert('Succès', 'Document importé avec succès.') },
              ]
            )
          }
          className="border-2 border-dashed border-slate-300 rounded-2xl p-5 items-center mb-6 bg-slate-50/50"
        >
          <Text className="text-2xl mb-1">☁️</Text>
          <Text className="text-xs font-bold text-slate-800">Ajouter un document médical</Text>
          <Text className="text-[10px] text-slate-400 mt-0.5">
            Scanner ordonnance, analyse, radio (PDF, Image)
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* FAB (+) */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          Alert.alert('Nouveau Document', 'Numérisation rapide activée.')
        }
        className="absolute right-5 bottom-5 w-13 h-13 rounded-full bg-rose-500 items-center justify-center shadow-lg shadow-rose-300"
      >
        <Text className="text-white text-2xl font-black mb-0.5">+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
