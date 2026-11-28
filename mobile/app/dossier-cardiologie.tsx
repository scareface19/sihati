import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function DossierCardiologieScreen() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* Header avec retour */}
      <View className="px-4 py-3 bg-white border-b border-slate-200 flex-row items-center gap-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center"
        >
          <Text className="text-slate-700 font-bold text-base">←</Text>
        </TouchableOpacity>
        <View>
          <Text className="text-lg font-black text-slate-900">Cardiologie</Text>
          <Text className="text-[11px] text-slate-400">Historique des examens et ordonnances</Text>
        </View>
      </View>

      <ScrollView className="px-4 py-4" showsVerticalScrollIndicator={false}>
        {/* Timeline des 3 documents (Screen 6 PDF) */}
        <View className="space-y-3 pl-2">
          {/* 1. Consultation Cardiologie (Cliquer ouvre le modal Screen 7) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setShowModal(true)}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-3"
          >
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-[10px] font-bold text-slate-400">12 Janvier 2026</Text>
              <View className="bg-sky-50 px-2 py-0.5 rounded-md">
                <Text className="text-[10px] font-bold text-sky-600">Consultation</Text>
              </View>
            </View>
            <Text className="text-xs font-black text-slate-900">Consultation Cardiologie</Text>
            <Text className="text-[11px] text-slate-500 mt-0.5">👤 Dr. Lyes Benmoussa</Text>
          </TouchableOpacity>

          {/* 2. Rapport ECG de Repos */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => Alert.alert('Rapport ECG', 'Rythme sinusal régulier à 72 bpm. Tracé normal.')}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-3"
          >
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-[10px] font-bold text-slate-400">3 Février 2026</Text>
              <View className="bg-amber-50 px-2 py-0.5 rounded-md">
                <Text className="text-[10px] font-bold text-amber-600">Radio / ECG</Text>
              </View>
            </View>
            <Text className="text-xs font-black text-slate-900">Rapport ECG de Repos</Text>
            <Text className="text-[11px] text-slate-500 mt-0.5">📍 Cabinet de Cardiologie Hydra</Text>
          </TouchableOpacity>

          {/* 3. Ordonnance Médicale */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => Alert.alert('Ordonnance', 'Traitement prescrit : Co-Aprovel 150mg 1cp/j le matin.')}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-3"
          >
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-[10px] font-bold text-slate-400">10 Mars 2026</Text>
              <View className="bg-sky-50 px-2 py-0.5 rounded-md">
                <Text className="text-[10px] font-bold text-sky-600">Ordonnance</Text>
              </View>
            </View>
            <Text className="text-xs font-black text-slate-900">Ordonnance Médicale</Text>
            <Text className="text-[11px] text-slate-500 mt-0.5">👤 Dr. Lyes Benmoussa</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* MODAL : FEUILLE DE CONSULTATION CARDIOLOGIE (Screen 7 PDF) */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-3xl max-h-[85%] p-5">
            {/* Modal Header */}
            <View className="flex-row justify-between items-center pb-3 border-b border-slate-100">
              <Text className="text-sm font-black text-slate-900">Consultation Cardiologie</Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
              >
                <Text className="text-slate-500 font-bold">✕</Text>
              </TouchableOpacity>
            </View>

            {/* Document Style Dactylographié */}
            <ScrollView className="py-4 font-mono">
              <View className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <Text className="font-black text-slate-900 text-xs">CABINET DE CARDIOLOGIE</Text>
                <Text className="font-bold text-sky-700 text-xs">Dr. Lyes Benmoussa</Text>
                <Text className="text-[10px] text-slate-500 mb-2">Adresse: Hydra, Alger / Tél: 021 60 10 20</Text>

                <View className="border-t border-slate-200 pt-2">
                  <Text className="text-[11px] text-slate-700">DATE: 12/01/2026</Text>
                  <Text className="text-[11px] text-slate-700">PATIENT: Ahmed Benali (62 ans)</Text>
                </View>

                <View className="border-t border-slate-200 pt-2 space-y-1">
                  <Text className="text-[11px] font-bold text-slate-900">MOTIF: Bilan trimestriel cardiovasculaire.</Text>
                  <Text className="text-[10px] text-slate-600">- Examen clinique : État général excellent.</Text>
                  <Text className="text-[10px] text-slate-600">- Pression artérielle : stable à 12.5/8 (125/80 mmHg).</Text>
                  <Text className="text-[10px] text-slate-600">- Auscultation cardiaque : Bruits du cœur réguliers, pas de souffle.</Text>
                  <Text className="text-[10px] text-slate-600">- ECG : Rythme sinusal régulier à 72 bpm. Pas d'anomalie.</Text>
                </View>

                <View className="border-t border-slate-200 pt-2">
                  <Text className="text-[11px] font-bold text-sky-800">CONCLUSION :</Text>
                  <Text className="text-[10px] text-slate-700 mt-0.5">
                    Hypertension bien contrôlée. Continuer le traitement actuel (Co-Aprovel 150mg). Prochain contrôle dans 3 mois.
                  </Text>
                </View>
              </View>
            </ScrollView>

            {/* Boutons d'action */}
            <View className="pt-2 border-t border-slate-100 flex-row gap-2">
              <TouchableOpacity
                onPress={() => {
                  setShowModal(false);
                  Alert.alert('Téléchargement', 'Rapport médical PDF téléchargé.');
                }}
                className="flex-1 py-3 bg-sky-500 rounded-xl items-center"
              >
                <Text className="text-white font-bold text-xs">📥 Télécharger PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="px-5 py-3 bg-slate-100 rounded-xl items-center"
              >
                <Text className="text-slate-700 font-bold text-xs">Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
