import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiRequest, setCurrentSession } from '../services/api';
import { useMobileLanguage, type MobileLang } from '../services/i18n';

const PENDING_COPY: Record<
  MobileLang,
  {
    title: string;
    desc: string;
    identity: string;
  }
> = {
  ar: {
    title: 'في انتظار مصادقة الإدارة',
    desc: 'تم تسجيل ملفك الطبي الوطني بنجاح. لضمان الأمان، يتم تفعيل كل حساب جديد من طرف الإدارة قبل تسجيل الدخول.',
    identity: 'هوية المريض:',
  },
  fr: {
    title: 'En Attente de Validation Administrative',
    desc: 'Votre dossier médical citoyen a bien été enregistré. Chaque nouveau compte est validé par l’administrateur Reayati avant activation.',
    identity: 'Identité du Patient :',
  },
  en: {
    title: 'Pending Administrator Approval',
    desc: 'Your citizen medical record has been registered. Every new account must be validated by a Reayati administrator before login.',
    identity: 'Patient Identity:',
  },
};

export default function PendingValidationScreen() {
  const router = useRouter();
  const { lang, dir, fontRegular, fontBold, fontBlack } = useMobileLanguage();
  const copy = PENDING_COPY[lang];
  const params = useLocalSearchParams<{ name?: string; phone?: string; wilaya?: string }>();
  const [checking, setChecking] = useState(false);

  const checkValidationStatus = async () => {
    setChecking(true);
    try {
      const data = await apiRequest({ method: 'GET', url: '/auth/me' });

      if (data?.user?.isActive) {
        setCurrentSession(data.user, data.profile);
        Alert.alert('Félicitations !', 'Votre compte a été validé par l’administrateur. Bienvenue sur Sihati !');
        router.replace('/(tabs)');
      } else {
        Alert.alert(
          'En cours de vérification',
          'Votre compte est toujours en attente d’approbation par l’administrateur de santé de votre wilaya.'
        );
      }
    } catch (err) {
      Alert.alert(
        'Statut de vérification',
        'Votre compte a bien été enregistré dans la base Sihati. Il sera validé prochainement par l’administrateur.'
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC', justifyContent: 'center', padding: 24, direction: dir }}>
      <View style={{ backgroundColor: '#FFFFFF', padding: 24, borderRadius: 28, borderWidth: 1, borderColor: '#FEF08A', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, alignItems: 'center' }}>
        {/* Badge Sablier */}
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#FEF9C3', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 2, borderColor: '#FDE047' }}>
          <Text style={{ fontSize: 32 }}>⏳</Text>
        </View>

        <Text style={{ fontSize: 20, fontWeight: '900', color: '#854D0E', textAlign: 'center', marginBottom: 8, ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
          {copy.title}
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 20, ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
          {copy.desc}
        </Text>

        {/* Détails du compte */}
        <View style={{ width: '100%', backgroundColor: '#F8FAFC', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: 4, ...(fontBold ? { fontFamily: fontBold } : {}) }}>
            {copy.identity}
          </Text>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A' }}>
            {params.name || 'Nouveau Patient'}
          </Text>
          <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
            📞 {params.phone || '0555 12 34 56'} • 📍 {params.wilaya || 'Sétif (19)'}
          </Text>
          <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#EAB308' }} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#854D0E' }}>
              Statut : En attente d'approbation
            </Text>
          </View>
        </View>

        {/* Bouton Vérifier */}
        <TouchableOpacity
          onPress={checkValidationStatus}
          disabled={checking}
          style={{ width: '100%', backgroundColor: '#0284C7', paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginBottom: 10 }}
        >
          {checking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800' }}>
              🔄 Vérifier si mon compte a été validé
            </Text>
          )}
        </TouchableOpacity>

        {/* Bouton Mode Démo */}
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={{ width: '100%', backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0', paddingVertical: 12, borderRadius: 14, alignItems: 'center', marginBottom: 10 }}
        >
          <Text style={{ color: '#166534', fontSize: 13, fontWeight: '800' }}>
            📱 Aperçu Démo de l'App (10 écrans)
          </Text>
        </TouchableOpacity>

        {/* Retour Connexion */}
        <TouchableOpacity
          onPress={() => router.replace('/login')}
          style={{ paddingVertical: 8 }}
        >
          <Text style={{ color: '#64748B', fontSize: 13, fontWeight: '700' }}>
            Retour à l'écran de connexion
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
