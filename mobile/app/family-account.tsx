import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, Baby, HeartHandshake, Syringe, Plus, X, CheckCircle2, ArrowRight } from 'lucide-react-native';
import { useMobileLanguage } from '../services/i18n';

interface FamilyMember {
  id: number;
  name: string;
  relation: string;
  age: string;
  category: 'CHILD' | 'ELDERLY' | 'ADULT';
  bloodGroup: string;
  notes: string;
  vaccines?: { name: string; status: 'DONE' | 'UPCOMING'; date: string }[];
}

export default function FamilyAccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lang, isRTL, fontRegular, fontBold, fontBlack } = useMobileLanguage();

  const [members, setMembers] = useState<FamilyMember[]>([
    {
      id: 1,
      name: 'ياسين بن علي',
      relation: lang === 'ar' ? 'ابن (متابعة اللقاحات)' : lang === 'en' ? 'Son (Vaccinations)' : 'Fils (Vaccins)',
      age: lang === 'ar' ? '4 سنوات' : '4 ans',
      category: 'CHILD',
      bloodGroup: 'O+',
      notes: lang === 'ar' ? 'متابعة جدول التلقيح الوطني للأطفال' : 'Suivi du calendrier vaccinal national',
      vaccines: [
        { name: 'DTaP-Polio (الجرعة الداعمة)', status: 'DONE', date: '18 mois' },
        { name: 'ROR (الحصبة والنكاف)', status: 'DONE', date: '12 mois' },
        { name: 'تذكير التلقيح المدرسي', status: 'UPCOMING', date: '6 ans' },
      ],
    },
    {
      id: 2,
      name: 'فاطمة بن علي',
      relation: lang === 'ar' ? 'الوالدة (رعاية كبار السن)' : lang === 'en' ? 'Mother (Elderly Care)' : 'Mère (Senior)',
      age: lang === 'ar' ? '68 سنة' : '68 ans',
      category: 'ELDERLY',
      bloodGroup: 'A+',
      notes: lang === 'ar' ? 'ضغط دم مرتفع • متابعة يومية للأدوية والمواعيد' : 'Hypertension • Suivi quotidien des traitements',
    },
  ]);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [age, setAge] = useState('');
  const [category, setCategory] = useState<'CHILD' | 'ELDERLY' | 'ADULT'>('CHILD');
  const [notes, setNotes] = useState('');

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert(lang === 'ar' ? 'تنبيه' : 'Info', lang === 'ar' ? 'يرجى إدخال اسم فرد العائلة.' : 'Veuillez saisir un nom.');
      return;
    }
    setMembers((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: name.trim(),
        relation: relation.trim() || (category === 'CHILD' ? 'طفل' : category === 'ELDERLY' ? 'كبار السن' : 'قريب'),
        age: age.trim() || '—',
        category,
        bloodGroup: 'O+',
        notes: notes.trim() || (category === 'CHILD' ? 'متابعة جدول التلقيح' : 'متابعة صحية عائلية'),
        vaccines: category === 'CHILD' ? [{ name: 'اللقاح الأولي (BCG / Polio)', status: 'UPCOMING', date: 'مجدول' }] : undefined,
      },
    ]);
    setName('');
    setRelation('');
    setAge('');
    setNotes('');
    setShowAdd(false);
  };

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
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}
            >
              <ArrowRight color="#FFFFFF" size={18} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: '#FFFFFF', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {lang === 'ar' ? 'حساب العائلة' : lang === 'en' ? 'Family Account' : 'Compte Famille'}
              </Text>
              <Text style={{ fontSize: 11, color: '#A7F3D0', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {lang === 'ar' ? 'متابعة لقاحات الأطفال وملفات كبار السن' : 'Suivi des vaccins enfants & dossiers seniors'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            style={{ backgroundColor: '#10B981', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 12, flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}
          >
            <Plus color="#FFFFFF" size={14} />
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              {lang === 'ar' ? 'إضافة' : 'Ajouter'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }} contentContainerStyle={{ paddingVertical: 16, gap: 12 }}>
        {members.map((m) => (
          <View key={m.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: m.category === 'CHILD' ? '#EFF6FF' : '#ECFDF5', alignItems: 'center', justifyContent: 'center' }}>
                  {m.category === 'CHILD' ? <Baby color="#2563EB" size={20} /> : m.category === 'ELDERLY' ? <HeartHandshake color="#059669" size={20} /> : <Users color="#065F46" size={20} />}
                </View>
                <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                  <Text style={{ fontSize: 14, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>{m.name}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {m.relation} • {m.age}
                  </Text>
                </View>
              </View>
              <View style={{ backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, fontWeight: '900', color: '#DC2626' }}>{m.bloodGroup}</Text>
              </View>
            </View>

            <Text style={{ fontSize: 12, color: '#475569', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, textAlign: isRTL ? 'right' : 'left', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
              {m.notes}
            </Text>

            {m.vaccines && m.vaccines.length > 0 && (
              <View style={{ marginTop: 10, gap: 6 }}>
                <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 5 }}>
                  <Syringe color="#2563EB" size={14} />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#1E3A8A', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                    {lang === 'ar' ? 'جدول اللقاحات:' : 'Calendrier vaccinal:'}
                  </Text>
                </View>
                {m.vaccines.map((v, i) => (
                  <View key={i} style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
                    <Text style={{ fontSize: 11, color: '#334155', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>{v.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: v.status === 'DONE' ? '#ECFDF5' : '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                      {v.status === 'DONE' && <CheckCircle2 color="#059669" size={11} />}
                      <Text style={{ fontSize: 10, fontWeight: '800', color: v.status === 'DONE' ? '#065F46' : '#1D4ED8' }}>
                        {v.status === 'DONE' ? (lang === 'ar' ? 'مكتمل' : 'Fait') : v.date}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" transparent onRequestClose={() => setShowAdd(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                {lang === 'ar' ? 'إضافة فرد إلى حساب العائلة' : 'Ajouter un membre de la famille'}
              </Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <X color="#64748B" size={18} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 6, marginBottom: 12 }}>
              {[
                { key: 'CHILD' as const, label: lang === 'ar' ? 'طفل (لقاحات)' : 'Enfant' },
                { key: 'ELDERLY' as const, label: lang === 'ar' ? 'كبار السن' : 'Senior' },
                { key: 'ADULT' as const, label: lang === 'ar' ? 'بالغ' : 'Adulte' },
              ].map((c) => (
                <TouchableOpacity
                  key={c.key}
                  onPress={() => setCategory(c.key)}
                  style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: category === c.key ? '#059669' : '#F1F5F9' }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '800', color: category === c.key ? '#FFFFFF' : '#475569', ...(fontBold ? { fontFamily: fontBold } : {}) }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 10, textAlign: isRTL ? 'right' : 'left' }}
            />
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8, marginBottom: 10 }}>
              <TextInput
                value={relation}
                onChangeText={setRelation}
                placeholder={lang === 'ar' ? 'صلة القرابة' : 'Lien'}
                style={{ flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
              />
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder={lang === 'ar' ? 'العمر' : 'Âge'}
                style={{ flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: isRTL ? 'right' : 'left' }}
              />
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={lang === 'ar' ? 'ملاحظات صحية أو أدوية' : 'Notes médicales'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 16, textAlign: isRTL ? 'right' : 'left' }}
            />

            <TouchableOpacity onPress={handleAdd} style={{ backgroundColor: '#059669', paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
                {lang === 'ar' ? 'حفظ في حساب العائلة' : 'Enregistrer'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
