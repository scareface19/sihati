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
import {
  Users,
  Baby,
  HeartHandshake,
  Syringe,
  Plus,
  X,
  CheckCircle2,
  ChevronLeft,
  User,
  Menu,
} from 'lucide-react-native';
import { useMobileLanguage } from '../services/i18n';

interface FamilyMember {
  id: number;
  name: string;
  relation: string;
  isSelf?: boolean;
  age: string;
  category: 'CHILD' | 'ELDERLY' | 'ADULT';
  bloodGroup: string;
  avatarBg: string;
  avatarColor: string;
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
      name: 'أحمد',
      relation: 'أنت',
      isSelf: true,
      age: '30 سنة',
      category: 'ADULT',
      bloodGroup: 'O+',
      avatarBg: '#DBEAFE',
      avatarColor: '#1D4ED8',
      notes: 'الحساب الرئيسي • متابعة ضغط الدم والأدوية اليومية',
    },
    {
      id: 2,
      name: 'فاطمة',
      relation: 'الزوجة',
      age: '28 سنة',
      category: 'ADULT',
      bloodGroup: 'A+',
      avatarBg: '#FCE7F3',
      avatarColor: '#BE185D',
      notes: 'متابعة الفحوصات الدورية والفيتامينات',
    },
    {
      id: 3,
      name: 'يوسف',
      relation: 'ابن',
      age: '10 سنوات',
      category: 'CHILD',
      bloodGroup: 'O+',
      avatarBg: '#E0F2FE',
      avatarColor: '#0369A1',
      notes: 'متابعة جدول التلقيح الوطني للأطفال والنمو',
      vaccines: [
        { name: 'DTaP-Polio (الجرعة الداعمة)', status: 'DONE', date: '6 سنوات' },
        { name: 'تذكير التلقيح المدرسي', status: 'UPCOMING', date: '11 سنة' },
      ],
    },
    {
      id: 4,
      name: 'مريم',
      relation: 'ابنة',
      age: '7 سنوات',
      category: 'CHILD',
      bloodGroup: 'A+',
      avatarBg: '#FEF3C7',
      avatarColor: '#B45309',
      notes: 'متابعة التلقيح المدرسي وفحص النظر',
      vaccines: [
        { name: 'ROR (الحصبة والنكاف)', status: 'DONE', date: '18 شهراً' },
        { name: 'تذكير التلقيح المدرسي', status: 'DONE', date: '6 سنوات' },
      ],
    },
  ]);

  const [selectedId, setSelectedId] = useState<number>(1);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [age, setAge] = useState('');
  const [category, setCategory] = useState<'CHILD' | 'ELDERLY' | 'ADULT'>('CHILD');
  const [notes, setNotes] = useState('');

  const selectedMember = members.find((m) => m.id === selectedId) || members[0];

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert(lang === 'ar' ? 'تنبيه' : 'Info', lang === 'ar' ? 'يرجى إدخال اسم فرد العائلة.' : 'Veuillez saisir un nom.');
      return;
    }
    const newId = Date.now();
    setMembers((prev) => [
      ...prev,
      {
        id: newId,
        name: name.trim(),
        relation: relation.trim() || (category === 'CHILD' ? 'طفل' : category === 'ELDERLY' ? 'كبار السن' : 'قريب'),
        age: age.trim() || '—',
        category,
        bloodGroup: 'O+',
        avatarBg: category === 'CHILD' ? '#E0F2FE' : '#ECFDF5',
        avatarColor: category === 'CHILD' ? '#0284C7' : '#059669',
        notes: notes.trim() || (category === 'CHILD' ? 'متابعة جدول التلقيح' : 'متابعة صحية عائلية'),
        vaccines: category === 'CHILD' ? [{ name: 'اللقاح الأولي (BCG / Polio)', status: 'UPCOMING', date: 'مجدول' }] : undefined,
      },
    ]);
    setSelectedId(newId);
    setName('');
    setRelation('');
    setAge('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F4F7FB' }}>
      {/* Clean Light Header matching screenshot */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 16,
          paddingTop: Math.max(insets.top, 18) + 8,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
          flexDirection: 'row-reverse',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronLeft color="#1E3A8A" size={20} />
          </TouchableOpacity>
          <Text style={{ fontSize: 19, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            {lang === 'ar' ? 'حساب عائلي' : lang === 'en' ? 'Family Account' : 'Compte Famille'}
          </Text>
        </View>
        <Menu color="#1D4ED8" size={22} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* Hero Card: إدارة عائلتك بسهولة */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 22,
            padding: 18,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            alignItems: 'flex-end',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
            إدارة عائلتك بسهولة
          </Text>
          <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4, textAlign: 'right', ...(fontRegular ? { fontFamily: fontRegular } : {}) }}>
            تابع صحة أفراد عائلتك • كل ما تحتاجه في مكان واحد
          </Text>
          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            style={{
              marginTop: 14,
              backgroundColor: '#0E5CAD',
              paddingHorizontal: 18,
              paddingVertical: 11,
              borderRadius: 99,
              flexDirection: 'row-reverse',
              alignItems: 'center',
              gap: 8,
              alignSelf: 'stretch',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <Plus color="#0E5CAD" size={14} strokeWidth={3} />
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', ...(fontBold ? { fontFamily: fontBold } : {}) }}>
              إضافة فرد جديد
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Family Member Cards matching screenshot */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexDirection: 'row-reverse', gap: 12, paddingVertical: 4 }}
        >
          {members.map((m) => {
            const isSelected = m.id === selectedMember?.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setSelectedId(m.id)}
                style={{
                  width: 112,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 18,
                  padding: 10,
                  alignItems: 'center',
                  borderWidth: isSelected ? 2 : 1,
                  borderColor: isSelected ? '#0E5CAD' : '#E2E8F0',
                }}
              >
                <View
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 16,
                    backgroundColor: m.avatarBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 8,
                  }}
                >
                  {m.category === 'CHILD' ? (
                    <Baby color={m.avatarColor} size={32} />
                  ) : m.category === 'ELDERLY' ? (
                    <HeartHandshake color={m.avatarColor} size={32} />
                  ) : (
                    <User color={m.avatarColor} size={32} />
                  )}
                </View>
                <Text style={{ fontSize: 13, fontWeight: '900', color: '#0F172A', textAlign: 'center', ...(fontBlack ? { fontFamily: fontBlack } : {}) }}>
                  {m.name}
                </Text>
                {m.isSelf && (
                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#0E5CAD' }}>(أنت)</Text>
                )}
                <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{m.age}</Text>
              </TouchableOpacity>
            );
          })}

          {/* + إضافة فرد Card */}
          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            style={{
              width: 104,
              backgroundColor: '#EBF3FC',
              borderRadius: 18,
              padding: 10,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: '#93C5FD',
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                borderWidth: 2,
                borderColor: '#0E5CAD',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
              }}
            >
              <Plus color="#0E5CAD" size={22} />
            </View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0E5CAD', textAlign: 'center' }}>
              إضافة فرد
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Selected Family Member Health Details */}
        {selectedMember && (
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: selectedMember.avatarBg, alignItems: 'center', justifyContent: 'center' }}>
                  <Users color={selectedMember.avatarColor} size={20} />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: '#0F172A' }}>
                    {selectedMember.name} {selectedMember.isSelf ? '(أنت)' : ''}
                  </Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#0E5CAD' }}>
                    {selectedMember.relation} • {selectedMember.age}
                  </Text>
                </View>
              </View>
              <View style={{ backgroundColor: '#FEF2F2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: '#DC2626' }}>{selectedMember.bloodGroup}</Text>
              </View>
            </View>

            <Text style={{ fontSize: 12, color: '#475569', backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, textAlign: 'right' }}>
              {selectedMember.notes}
            </Text>

            {selectedMember.vaccines && selectedMember.vaccines.length > 0 && (
              <View style={{ marginTop: 12, gap: 6 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
                  <Syringe color="#0E5CAD" size={14} />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#1E3A8A' }}>
                    جدول اللقاحات:
                  </Text>
                </View>
                {selectedMember.vaccines.map((v, i) => (
                  <View key={i} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F1F5F9' }}>
                    <Text style={{ fontSize: 12, color: '#334155' }}>{v.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: v.status === 'DONE' ? '#ECFDF5' : '#EFF6FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                      {v.status === 'DONE' && <CheckCircle2 color="#059669" size={12} />}
                      <Text style={{ fontSize: 10, fontWeight: '800', color: v.status === 'DONE' ? '#065F46' : '#1D4ED8' }}>
                        {v.status === 'DONE' ? 'مكتمل' : v.date}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Add Member Modal */}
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
                  style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: category === c.key ? '#0E5CAD' : '#F1F5F9' }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '800', color: category === c.key ? '#FFFFFF' : '#475569', ...(fontBold ? { fontFamily: fontBold } : {}) }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 10, textAlign: 'right' }}
            />
            <View style={{ flexDirection: 'row-reverse', gap: 8, marginBottom: 10 }}>
              <TextInput
                value={relation}
                onChangeText={setRelation}
                placeholder={lang === 'ar' ? 'صلة القرابة' : 'Lien'}
                style={{ flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: 'right' }}
              />
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder={lang === 'ar' ? 'العمر (مثال: 10 سنوات)' : 'Âge'}
                style={{ flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, textAlign: 'right' }}
              />
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={lang === 'ar' ? 'ملاحظات صحية أو أدوية' : 'Notes médicales'}
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 16, textAlign: 'right' }}
            />

            <TouchableOpacity onPress={handleAdd} style={{ backgroundColor: '#0E5CAD', paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}>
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
