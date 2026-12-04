import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, FileText, Pill, Stethoscope, User, FlaskConical } from 'lucide-react-native';
import { useMobileLanguage } from '../../services/i18n';

export default function TabLayout() {
  const { lang, dir, fontBold } = useMobileLanguage();
  const insets = useSafeAreaInsets();

  const titles = {
    ar: { home: 'الرئيسية', record: 'الملف', lab: 'المخبر', pharm: 'الصيدليات', appts: 'الأطباء', profile: 'ملفي' },
    fr: { home: 'Accueil', record: 'Dossier', lab: 'Labo', pharm: 'Pharmacies', appts: 'Médecins', profile: 'Profil' },
    en: { home: 'Home', record: 'Record', lab: 'Labs', pharm: 'Pharmacies', appts: 'Doctors', profile: 'Profile' },
  }[lang];
  return (
    <Tabs
      id={undefined}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 8,
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          elevation: 20,
          zIndex: 1000,
          direction: dir,
        },
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          ...(fontBold ? { fontFamily: fontBold } : {}),
        },
      }}
    >
      {/* 1. الرئيسية / Accueil */}
      <Tabs.Screen
        name="index"
        options={{
          title: titles.home,
          tabBarIcon: ({ color, size }) => <Home color={color} size={size || 20} />,
        }}
      />

      {/* 2. الملف الطبي / Dossier Médical */}
      <Tabs.Screen
        name="medical-record"
        options={{
          title: titles.record,
          tabBarIcon: ({ color, size }) => <FileText color={color} size={size || 20} />,
        }}
      />

      {/* 3. المخبر والأشعة / Labo & Radios */}
      <Tabs.Screen
        name="laboratory"
        options={{
          title: titles.lab,
          tabBarIcon: ({ color, size }) => <FlaskConical color={color} size={size || 20} />,
        }}
      />

      {/* 3. الصيدليات / Pharmacies */}
      <Tabs.Screen
        name="pharmacies"
        options={{
          title: titles.pharm,
          tabBarIcon: ({ color, size }) => <Pill color={color} size={size || 20} />,
        }}
      />

      {/* 4. الأطباء / Médecins */}
      <Tabs.Screen
        name="appointments"
        options={{
          title: titles.appts,
          tabBarIcon: ({ color, size }) => <Stethoscope color={color} size={size || 20} />,
        }}
      />

      {/* 5. ملفي / Profil */}
      <Tabs.Screen
        name="more"
        options={{
          title: titles.profile,
          tabBarIcon: ({ color, size }) => <User color={color} size={size || 20} />,
        }}
      />

      {/* Hidden helper screens */}
      <Tabs.Screen
        name="medications"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
