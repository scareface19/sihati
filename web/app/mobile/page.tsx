'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Bell,
  Heart,
  Droplet,
  Folder,
  Search,
  User,
  Home,
  Check,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  ChevronLeft,
  X,
  UploadCloud,
  FileText,
  Activity,
  AlertCircle,
  Phone,
  Shield,
  Stethoscope,
  Eye,
  CheckCircle2,
  Share2,
  Download,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

import api from '@/lib/api';

const PHARMACIES_LIST = [
  {
    id: 1,
    name: 'صيدلية بلمعزة • Pharmacie Belmaaza',
    pharmacist: 'د. يوسف بلمعزة',
    commune: 'Sétif Centre',
    address: 'شارع 8 ماي 1945، بالقرب من ساحة عين الفوارة',
    phone: '036 84 12 55',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '0.8 km',
    chifa: true,
    availableMeds: ['Doliprane 1000mg', 'Co-Aprovel 150mg', 'Tareg 80mg', 'Kardégic 75mg', 'Augmentin 1g'],
  },
  {
    id: 2,
    name: 'صيدلية النور • Pharmacie En-Nour',
    pharmacist: 'د. خديجة عماري',
    commune: 'Sétif - Bizard',
    address: 'حي بيزار، مقابل العيادة المركزية متعددة الخدمات',
    phone: '036 91 45 20',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '2.1 km',
    chifa: true,
    availableMeds: ['Insuline Lantus', 'Ventoline 100µg', 'Amoxicilline 500mg', 'Solupred 20mg'],
  },
  {
    id: 3,
    name: 'صيدلية الهضاب • Pharmacie El Hidhab',
    pharmacist: 'د. سمير مبروك',
    commune: 'El Eulma',
    address: 'شارع دبي التجاري، العلمة، سطيف',
    phone: '036 87 60 90',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '18 km',
    chifa: true,
    availableMeds: ['Glucophage 850mg', 'Lovenox 4000 UI', 'Dafalgan 1g', 'Aspegic 100mg'],
  },
  {
    id: 4,
    name: 'صيدلية عين الفوارة • Pharmacie Ain Fouara',
    pharmacist: 'د. نسيمة حمودي',
    commune: 'Sétif Centre',
    address: 'ساحة عين الفوارة، مقابل المسجد العتيق',
    phone: '036 83 22 11',
    isNightGuard: false,
    openingHours: '08:00 - 21:00',
    distance: '0.5 km',
    chifa: true,
    availableMeds: ['Panadol 500mg', 'Clamoxyl 1g', 'Mopral 20mg', 'Spasfon'],
  },
  {
    id: 5,
    name: 'صيدلية الأمل • Pharmacie El Amel',
    pharmacist: 'د. أمين قادري',
    commune: 'Hydra (Alger)',
    address: 'Boulevard des Martyrs, Hydra, Alger',
    phone: '021 60 45 10',
    isNightGuard: true,
    openingHours: '24h/24h (حراسة ليلية)',
    distance: '1.2 km',
    chifa: true,
    availableMeds: ['Co-Aprovel 150mg', 'Tahor 20mg', 'Aprovel 300mg', 'Kardégic'],
  },
];

export default function MobilePatientCompanionPage() {
  // Navigation states: 'AUTH_PHONE' | 'AUTH_OTP' | 'AUTH_REGISTER' | 'AUTH_PENDING_VALIDATION' | 'MAIN'
  const [authStep, setAuthStep] = useState<
    'AUTH_PHONE' | 'AUTH_OTP' | 'AUTH_REGISTER' | 'AUTH_PENDING_VALIDATION' | 'MAIN'
  >('AUTH_PHONE');
  const [phoneNumber, setPhoneNumber] = useState('0555123456');
  const [password, setPassword] = useState('password123');
  const [otpDigits, setOtpDigits] = useState(['1', '2', '3', '4', '5', '6']);
  const [authLoading, setAuthLoading] = useState(false);

  // Registration Form State
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regNin, setRegNin] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regWilaya, setRegWilaya] = useState('Sétif (19)');
  const [regBloodGroup, setRegBloodGroup] = useState('O+');
  const [regPassword, setRegPassword] = useState('');

  // Active Citizen Profile State
  const [activeUser, setActiveUser] = useState<any>({
    firstName: 'Ahmed',
    lastName: 'Benali',
    phone: '0555 12 34 56',
    wilaya: 'Sétif (19)',
    bloodGroup: 'O+',
    isActive: true,
  });

  // Tabs within MAIN: 'accueil' | 'dossier' | 'pharmacies' | 'medecins' | 'profil'
  const [currentTab, setCurrentTab] = useState<'accueil' | 'dossier' | 'pharmacies' | 'medecins' | 'profil'>('accueil');

  // Radar des Pharmacies State
  const [pharmacySearch, setPharmacySearch] = useState('');
  const [pharmacyNightOnly, setPharmacyNightOnly] = useState(false);
  const [selectedPharmacyCommune, setSelectedPharmacyCommune] = useState('ALL');

  // Sub-screens within dossier: null | 'CARDIOLOGIE'
  const [dossierFolder, setDossierFolder] = useState<string | null>(null);
  const [selectedConsultation, setSelectedConsultation] = useState<boolean>(false);

  // Doctors list and booking modal
  const [doctorSearch, setDoctorSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<'ALL' | 'Cardiologue' | 'Endocrinologue' | 'Généraliste'>('ALL');
  const [selectedWilaya, setSelectedWilaya] = useState('ALL');
  const [bookingDoctor, setBookingDoctor] = useState<any | null>(null);
  const [selectedDay, setSelectedDay] = useState('DIM 29');
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Medication checklist state
  const [medChecked, setMedChecked] = useState(true);

  // Document upload modal simulation
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadToast, setUploadToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setUploadToast(msg);
    setTimeout(() => setUploadToast(null), 3500);
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      // Appel API Réel Login
      const res = await api.post('/auth/login', {
        phoneOrEmail: phoneNumber.trim(),
        password: password.trim() || 'password123',
      });
      const { user, accessToken, status } = res.data;
      if (accessToken) {
        localStorage.setItem('sihati_token', accessToken);
        localStorage.setItem('sihati_user', JSON.stringify(user));
      }
      setActiveUser(user);

      if (user?.isActive === false || status === 'PENDING_VALIDATION') {
        setAuthStep('AUTH_PENDING_VALIDATION');
      } else {
        setAuthStep('MAIN');
        triggerToast(`Bienvenue, ${user?.firstName || 'Patient'} !`);
      }
    } catch (err: any) {
      // Si échec API (ex: mode hors ligne), permettre la poursuite avec OTP démo
      setAuthStep('AUTH_OTP');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNin = regNin.replace(/\s+/g, '').trim();
    if (!regFirstName.trim() || !regLastName.trim() || !cleanNin || !regPhone.trim()) {
      triggerToast('Veuillez remplir nom, prénom, NIN (10-18 chiffres) et téléphone.');
      return;
    }
    setAuthLoading(true);
    try {
      const payload = {
        firstName: regFirstName.trim(),
        lastName: regLastName.trim(),
        nin: cleanNin,
        phone: regPhone.trim(),
        wilaya: regWilaya.replace(/\s*\(.*\)/, '').trim(),
        bloodGroup: regBloodGroup,
        password: regPassword || 'password123',
        role: 'PATIENT',
      };
      const res = await api.post('/auth/register', payload);
      const newUser = res.data?.user || payload;
      setActiveUser({ ...newUser, isActive: false });
      setAuthStep('AUTH_PENDING_VALIDATION');
      triggerToast('Dossier créé ! En attente de validation administrative.');
    } catch (err: any) {
      // Auto-fallback résilient
      setActiveUser({
        firstName: regFirstName,
        lastName: regLastName,
        phone: regPhone,
        wilaya: regWilaya,
        bloodGroup: regBloodGroup,
        isActive: false,
      });
      setAuthStep('AUTH_PENDING_VALIDATION');
      triggerToast('Dossier enregistré localement (En attente de validation).');
    } finally {
      setAuthLoading(false);
    }
  };

  const checkValidationStatus = async () => {
    setAuthLoading(true);
    try {
      const res = await api.get('/auth/me');
      if (res.data?.user?.isActive) {
        setActiveUser(res.data.user);
        setAuthStep('MAIN');
        triggerToast('Félicitations ! Votre compte est validé.');
      } else {
        triggerToast('Statut : En attente d’approbation par l’administrateur.');
      }
    } catch (e) {
      triggerToast('Dossier en attente de validation dans la console Admin.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthStep('MAIN');
    triggerToast('Connexion réussie (Mode Démo).');
  };

  return (
    <div
      dir="rtl"
      style={{ fontFamily: "'Cairo', 'Noto Sans Arabic', sans-serif" }}
      className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 font-sans"
    >
      {/* Toast Notification */}
      {uploadToast && (
        <div className="fixed top-4 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
          <span>{uploadToast}</span>
        </div>
      )}

      {/* Header bar on desktop only */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-[420px] mb-3 text-xs text-slate-500 font-medium">
        <Link href="/login" className="flex items-center gap-1 hover:text-emerald-700 font-bold">
          <ChevronLeft className="w-4 h-4" />
          <span>Portail Web Pro (Médecins & Pharmacies)</span>
        </Link>
        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-[10px]">
          Compagnon Mobile Patient
        </span>
      </div>

      {/* Real Android APK Download Banner */}
      <div className="w-full max-w-[420px] mb-3 px-3 sm:px-0">
        <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 text-white rounded-2xl p-3.5 shadow-lg border border-emerald-600 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black truncate">REAYATI Mobile • تطبيق رعايتي</p>
              <p className="text-[10px] text-emerald-200 truncate">Android APK Réel • v1.0.0</p>
            </div>
          </div>
          <a
            href="/downloads/reayati-patient.apk"
            download="reayati-patient.apk"
            className="shrink-0 px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-900 font-black text-xs rounded-xl flex items-center gap-1.5 shadow transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تحميل APK</span>
          </a>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PHONE FRAME (MOCKUP RESPONSIVE)                                          */}
      {/* ========================================================================= */}
      <div className="w-full max-w-[420px] h-[100vh] sm:h-[840px] bg-[#F8FAFC] sm:rounded-[40px] shadow-2xl border-0 sm:border-[8px] sm:border-slate-800 flex flex-col overflow-hidden relative">
        {/* Smartphone top camera notch simulation */}
        <div className="hidden sm:flex justify-center pt-2 pb-1 z-30 shrink-0 bg-[#F8FAFC]">
          <div className="w-24 h-4 bg-slate-800 rounded-full flex items-center justify-end px-2">
            <div className="w-2 h-2 rounded-full bg-slate-700"></div>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* ÉCRAN 1 : CONNEXION PATIENT (Téléphone + Mot de passe ou OTP)           */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_PHONE' && (
          <div className="flex-1 flex flex-col justify-center px-6 py-6 text-center animate-fadeIn overflow-y-auto">
            <div className="my-auto space-y-5">
              {/* Logo Cyan */}
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 shadow-sm">
                <Plus className="w-8 h-8 stroke-[2.5]" />
              </div>

              <div>
                <img src="/images/reayati-logo.png" alt="Reayati" className="w-20 h-20 rounded-2xl mx-auto mb-3 shadow-sm border border-emerald-100 object-cover" />
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">REAYATI • رعايتي</h1>
                <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
                  Portail Mobile Citoyen & Dossier Médical Numérique National
                </p>
              </div>

              <form onSubmit={handlePhoneSubmit} className="space-y-3.5 pt-1 text-start">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    NUMÉRO DE TÉLÉPHONE / رقم الهاتف
                  </label>
                  <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-emerald-500">
                    <span className="px-3 py-2.5 text-xs font-bold text-slate-700 bg-slate-50 border-r border-slate-200">
                      +213 ▾
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0555 12 34 56"
                      className="w-full px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    MOT DE PASSE / كلمة المرور
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition shadow-md shadow-emerald-100 flex items-center justify-center gap-2"
                  >
                    {authLoading ? 'Connexion en cours...' : 'Se Connecter'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveUser({
                        firstName: 'Ahmed',
                        lastName: 'Benali',
                        phone: '0555 12 34 56',
                        wilaya: 'Sétif (19)',
                        bloodGroup: 'O+',
                        isActive: true,
                      });
                      setAuthStep('MAIN');
                      triggerToast('Session Démo active (Patient Certifié)');
                    }}
                    className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs transition"
                  >
                    ⚡ Accès Immédiat Mode Démo (1 clic)
                  </button>
                </div>
              </form>

              {/* Bouton Inscription */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] text-slate-500">Nouveau citoyen sur la plateforme ?</p>
                <button
                  type="button"
                  onClick={() => setAuthStep('AUTH_REGISTER')}
                  className="mt-1 text-xs font-black text-emerald-600 hover:text-emerald-700 underline"
                >
                  Créer mon Dossier Médical (Inscription) →
                </button>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 pt-3">
              Plateforme Santé Algérie • Protection Données Loi 18-07
            </p>
          </div>
        )}

        {/* ======================================================================= */}
        {/* ÉCRAN INSCRIPTION : NOUVEAU DOSSIER CITOYEN PATIENT                      */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_REGISTER' && (
          <div className="flex-1 flex flex-col justify-start px-6 py-6 text-start animate-fadeIn overflow-y-auto">
            <button
              onClick={() => setAuthStep('AUTH_PHONE')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 mb-4 inline-flex items-center gap-1"
            >
              ← Retour à la connexion
            </button>

            <h2 className="text-xl font-black text-slate-900">Nouveau Dossier Citoyen</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Remplissez vos informations pour créer votre dossier médical national.
            </p>

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Prénom / الاسم</label>
                  <input
                    type="text"
                    required
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder="Ex: Karim"
                    className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nom / اللقب</label>
                  <input
                    type="text"
                    required
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    placeholder="Ex: Belkacem"
                    className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-emerald-700 uppercase mb-1">NIN / رقم التعريف الوطني *</label>
                <input
                  type="text"
                  required
                  maxLength={18}
                  value={regNin}
                  onChange={(e) => setRegNin(e.target.value)}
                  placeholder="199819001234567890"
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-emerald-200 rounded-xl bg-emerald-50/50 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Téléphone (+213)</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="0555 12 34 56"
                  className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Wilaya</label>
                  <select
                    value={regWilaya}
                    onChange={(e) => setRegWilaya(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Sétif (19)">Sétif (19)</option>
                    <option value="Alger (16)">Alger (16)</option>
                    <option value="Oran (31)">Oran (31)</option>
                    <option value="Constantine (25)">Constantine (25)</option>
                    <option value="Batna (05)">Batna (05)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Groupe Sanguin</label>
                  <select
                    value={regBloodGroup}
                    onChange={(e) => setRegBloodGroup(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-bold text-rose-700 border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="O+">O+</option>
                    <option value="A+">A+</option>
                    <option value="B+">B+</option>
                    <option value="AB+">AB+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mot de passe</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[10px] text-amber-800 leading-relaxed mt-2">
                ⚠️ <strong>Validation Administrative :</strong> Conformément aux protocoles de santé, votre compte sera vérifié par l'administrateur Sihati avant d'être accessible aux médecins.
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition shadow-md shadow-emerald-100 mt-2"
              >
                {authLoading ? 'Enregistrement...' : 'Enregistrer mon Dossier Médical'}
              </button>
            </form>
          </div>
        )}

        {/* ======================================================================= */}
        {/* ÉCRAN ATTENTE VALIDATION ADMINISTRATIVE                                 */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_PENDING_VALIDATION' && (
          <div className="flex-1 flex flex-col justify-center px-6 py-6 text-center animate-fadeIn overflow-y-auto">
            <div className="my-auto space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-300 flex items-center justify-center text-amber-600 shadow-sm text-2xl">
                ⏳
              </div>

              <div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider">
                  En Attente de Validation Administrative
                </span>
                <h2 className="text-lg font-black text-slate-900 mt-2">
                  Dossier Médical Enregistré !
                </h2>
                <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
                  Votre compte a bien été transmis aux services administratifs de santé. Un administrateur doit approuver votre identité avant que votre médecin puisse accéder à votre dossier.
                </p>
              </div>

              {/* Fiche Citoyen Récapitulatif */}
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 text-start space-y-1.5 text-xs">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Récapitulatif Citoyen</p>
                <p className="font-black text-slate-900">{activeUser?.firstName} {activeUser?.lastName}</p>
                <p className="text-slate-600 font-medium">📞 {activeUser?.phone} • 📍 {activeUser?.wilaya}</p>
                <div className="flex items-center gap-1.5 pt-1 text-[11px] font-bold text-amber-700">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>Statut : En cours d'examen administratif</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={checkValidationStatus}
                  disabled={authLoading}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition shadow-md shadow-emerald-100"
                >
                  {authLoading ? 'Vérification...' : '🔄 Vérifier si mon compte a été validé'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('MAIN');
                    triggerToast('Aperçu du dossier médical (Mode Test)');
                  }}
                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs transition border border-emerald-200"
                >
                  📱 Aperçu Direct de l'Application (Démo)
                </button>

                <button
                  type="button"
                  onClick={() => setAuthStep('AUTH_PHONE')}
                  className="w-full py-2 text-slate-500 hover:text-slate-700 font-semibold text-xs transition"
                >
                  Retour à la connexion
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* ÉCRAN 2 : SAISIR LE CODE OTP REÇU (Page 2 PDF)                          */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_OTP' && (
          <div className="flex-1 flex flex-col justify-center px-6 py-8 text-center animate-fadeIn">
            <div className="my-auto space-y-6">
              {/* Logo Cyan */}
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 shadow-sm">
                <Plus className="w-10 h-10 stroke-[2.5]" />
              </div>

              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">REAYATI • رعايتي</h1>
                <p className="text-xs text-slate-500 mt-2 max-w-[260px] mx-auto leading-relaxed">
                  Votre compagnon médical numérique algérien. Simple. Sécurisé. Toujours avec vous.
                </p>
              </div>

              <form onSubmit={handleOtpSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3">
                    SAISIR LE CODE OTP REÇU / رمز التحقق
                  </label>
                  {/* 6 Digit boxes */}
                  <div className="flex justify-center gap-2">
                    {otpDigits.map((digit, idx) => (
                      <div
                        key={idx}
                        className="w-11 h-13 border-2 border-slate-200 bg-white rounded-xl flex items-center justify-center text-lg font-black text-emerald-600 shadow-xs"
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  Entrez le code <span className="font-bold text-emerald-600">123456</span> pour tester la démonstration.
                </p>

                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-sm transition shadow-md shadow-emerald-100"
                  >
                    Vérifier et Se Connecter
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthStep('AUTH_PHONE')}
                    className="w-full py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs transition"
                  >
                    Retour
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* ÉCRAN PRINCIPAL : AVEC BARRE INFÉRIEURE À 4 ONGLETS                     */}
        {/* ======================================================================= */}
        {authStep === 'MAIN' && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden relative">
            {/* Scrollable Screen Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {/* =================================================================== */}
              {/* ONGLET 1 : ACCUEIL / DASHBOARD PATIENT (Page 3 PDF)                 */}
              {/* =================================================================== */}
              {currentTab === 'accueil' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Header Institutional Emerald (identique à l'application mobile) */}
                  <div className="-mx-5 -mt-4 bg-[#064E3B] text-white px-5 pt-4 pb-5 rounded-b-3xl shadow-md">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src="/images/reayati-logo.png"
                          alt="Reayati"
                          className="w-10 h-10 rounded-xl border border-emerald-400/40 object-cover bg-white"
                        />
                        <div>
                          <h2 className="text-sm font-black tracking-tight">رعايتي Reayati</h2>
                          <p className="text-[10px] text-emerald-200 font-semibold">
                            الملف الطبي الرقمي • قانون 18-07
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => triggerToast('تنبيه طوارئ الحماية المدنية (14) جاهز')}
                          className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center gap-1 shadow"
                        >
                          <span>14</span>
                          <AlertCircle className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => triggerToast('لا توجد إشعارات جديدة.')}
                          className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white relative"
                        >
                          <Bell className="w-4 h-4" />
                          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-[#064E3B]"></span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-emerald-200 font-semibold">مرحباً بك</p>
                        <h3 className="text-base font-black text-white leading-tight">
                          {activeUser?.firstName || 'محمد أمين'} {activeUser?.lastName || 'بن علي'}
                        </h3>
                        <p className="text-[10px] text-emerald-200 mt-0.5">NIN: — • Sétif</p>
                      </div>
                      <div className="bg-white rounded-2xl px-3 py-2 text-center shadow">
                        <span className="block text-[9px] font-bold text-slate-500">الفصيلة</span>
                        <span className="text-sm font-black text-rose-600">O+</span>
                      </div>
                    </div>
                  </div>

                  {/* Rappel Important Banner (Rose / Rouge doux) */}
                  <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-rose-700">Rappel Important</h4>
                      <p className="text-[11px] text-rose-600 font-medium leading-relaxed mt-0.5">
                        Pensez à renouveler votre ordonnance de Cardiologie avant le 30 mai.
                      </p>
                    </div>
                  </div>

                  {/* KPIs Vitaux (2 Colonnes) */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Tension Artérielle */}
                    <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
                      <div className="flex items-center gap-1.5 text-rose-500 text-[11px] font-bold">
                        <Heart className="w-3.5 h-3.5 fill-rose-500" />
                        <span>Tension Artérielle</span>
                      </div>
                      <div className="text-xl font-black text-slate-900 mt-1">12 / 8</div>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                        Stable
                      </span>
                    </div>

                    {/* Glycémie à jeun */}
                    <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
                      <div className="flex items-center gap-1.5 text-emerald-500 text-[11px] font-bold">
                        <Droplet className="w-3.5 h-3.5 fill-emerald-500" />
                        <span>Glycémie à jeun</span>
                      </div>
                      <div className="text-xl font-black text-slate-900 mt-1">0.98 <span className="text-xs font-bold text-slate-400">g/L</span></div>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                        Normal
                      </span>
                    </div>
                  </div>

                  {/* Carte Accès Radar des Pharmacies de Garde */}
                  <div
                    onClick={() => setCurrentTab('pharmacies')}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-3.5 text-white shadow-md shadow-emerald-900/10 cursor-pointer hover:opacity-95 transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shrink-0">
                        🏥
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-black text-white">Radar des Pharmacies</h4>
                          <span className="bg-emerald-400/30 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-white/20 animate-pulse">
                            🌙 24h/24
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-100 font-medium leading-tight mt-0.5">
                          صيدليات الحراسة ومخزون الأدوية المتوفرة
                        </p>
                      </div>
                    </div>
                    <span className="bg-white/20 px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0">
                      Ouvrir →
                    </span>
                  </div>

                  {/* Prochain Rendez-vous */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Prochain Rendez-vous / الموعد المقبل
                    </h3>
                    <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</h4>
                        <p className="text-[11px] text-emerald-600 font-bold mt-0.5">Cardiologue / طبيب أمراض القلب</p>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          Hydra, Alger
                        </p>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-center text-emerald-800">
                        <span className="block text-xs font-black uppercase">MER 27</span>
                        <span className="block text-[10px] font-bold text-emerald-600">10:00 AM</span>
                      </div>
                    </div>
                  </div>

                  {/* Rappels de Médicaments Quotidiens */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Rappels de Médicaments / الأدوية اليومية
                    </h3>
                    <div
                      onClick={() => setMedChecked(!medChecked)}
                      className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition"
                    >
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center transition ${
                          medChecked ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                        }`}
                      >
                        {medChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div>
                        <h4 className={`text-xs font-bold ${medChecked ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          Co-Aprovel 150mg
                        </h4>
                        <p className="text-[10px] text-slate-400">
                          08:00 AM — Pour l'hypertension (Tension)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================================== */}
              {/* ONGLET 2 : DOSSIER MÉDICAL PAR SPÉCIALITÉ (Pages 4, 5, 6, 7 PDF)    */}
              {/* =================================================================== */}
              {currentTab === 'dossier' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* SI AUCUN DOSSIER OUVERT : VUE LISTE DES SPÉCIALITÉS (Pages 4 & 5) */}
                  {!dossierFolder ? (
                    <>
                      <div>
                        <h2 className="text-base font-black text-slate-900">Dossier Médical</h2>
                        <p className="text-xs text-slate-500">Organisé par spécialité médicale</p>
                      </div>

                      {/* Fiche d'Urgence Rapide */}
                      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-black text-rose-600">
                          <Plus className="w-4 h-4 stroke-[3]" />
                          <span>Fiche d'Urgence Rapide</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-emerald-100">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Groupe Sanguin</span>
                            <span className="font-black text-slate-900 text-xs">O +</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Allergies Critiques</span>
                            <span className="font-bold text-rose-700">Pénicilline</span>
                          </div>
                        </div>
                        <div className="pt-1 border-t border-emerald-100">
                          <span className="text-slate-400 block text-[10px]">Maladie Chronique</span>
                          <span className="font-semibold text-slate-800 text-[11px]">
                            Hypertension Artérielle, Diabète Type 2
                          </span>
                        </div>
                      </div>

                      {/* Dossiers Médicaux / المجلدات الطبية (Grille 2 Colonnes) */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-black text-slate-900">Dossiers Médicaux / المجلدات الطبية</h3>

                        <div className="grid grid-cols-2 gap-3">
                          {/* 1. Cardiologie (Cliquable avec 3 documents) */}
                          <button
                            onClick={() => setDossierFolder('CARDIOLOGIE')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2">
                              <Heart className="w-5 h-5 fill-rose-600" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Cardiologie
                            </h4>
                            <p className="text-[10px] text-slate-400">أمراض القلب</p>
                            <span className="text-[10px] font-bold text-slate-500 mt-2 bg-slate-100 px-2 py-0.5 rounded-full">
                              3 documents
                            </span>
                          </button>

                          {/* 2. Endocrinologie */}
                          <button
                            onClick={() => triggerToast('Dossier Endocrinologie (1 document archivé)')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-2">
                              <Droplet className="w-5 h-5 fill-red-600" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Endocrinologie
                            </h4>
                            <p className="text-[10px] text-slate-400">الغدد والسكري</p>
                            <span className="text-[10px] font-bold text-slate-500 mt-2 bg-slate-100 px-2 py-0.5 rounded-full">
                              1 document
                            </span>
                          </button>

                          {/* 3. Pneumologie */}
                          <button
                            onClick={() => triggerToast('Dossier Pneumologie (1 document archivé)')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                              <Activity className="w-5 h-5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Pneumologie
                            </h4>
                            <p className="text-[10px] text-slate-400">الأمراض الصدرية</p>
                            <span className="text-[10px] font-bold text-slate-500 mt-2 bg-slate-100 px-2 py-0.5 rounded-full">
                              1 document
                            </span>
                          </button>

                          {/* 4. Médecine Générale */}
                          <button
                            onClick={() => triggerToast('Dossier Médecine Générale vide.')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-2">
                              <Stethoscope className="w-5 h-5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Médecine Générale
                            </h4>
                            <p className="text-[10px] text-slate-400">طب عام</p>
                            <span className="text-[10px] text-slate-400 mt-2">0 documents</span>
                          </button>

                          {/* 5. Ophtalmologie */}
                          <button
                            onClick={() => triggerToast('Dossier Ophtalmologie vide.')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2">
                              <Eye className="w-5 h-5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Ophtalmologie
                            </h4>
                            <p className="text-[10px] text-slate-400">طب العيون</p>
                            <span className="text-[10px] text-slate-400 mt-2">0 documents</span>
                          </button>

                          {/* 6. Laboratoire / Analyses */}
                          <button
                            onClick={() => triggerToast('Dossier Analyses vide.')}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center flex flex-col items-center hover:shadow-md transition active:scale-95 group"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                              <FileText className="w-5 h-5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">
                              Laboratoire / Analyses
                            </h4>
                            <p className="text-[10px] text-slate-400">التحاليل الطبية</p>
                            <span className="text-[10px] text-slate-400 mt-2">0 documents</span>
                          </button>
                        </div>
                      </div>

                      {/* Zone Ajouter un Document Médical (Scanner ordonnance, etc.) */}
                      <div
                        onClick={() => setShowUploadModal(true)}
                        className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 transition space-y-1"
                      >
                        <UploadCloud className="w-6 h-6 text-emerald-500 mx-auto" />
                        <h4 className="text-xs font-bold text-slate-800">Ajouter un document médical</h4>
                        <p className="text-[10px] text-slate-400">Scanner ordonnance, analyse, radio (PDF, Image)</p>
                      </div>
                    </>
                  ) : (
                    /* SI DOSSIER CARDIOLOGIE OUVERT : TIMELINE (Page 6 PDF) */
                    <div className="space-y-4 animate-fadeIn">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setDossierFolder(null)}
                          className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div>
                          <h2 className="text-base font-black text-slate-900">Cardiologie</h2>
                          <p className="text-xs text-slate-400">Historique des examens et ordonnances</p>
                        </div>
                      </div>

                      {/* Timeline des 3 documents */}
                      <div className="space-y-3 relative before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-emerald-200 pl-6">
                        {/* 1. Consultation Cardiologie (Cliquer ouvre Page 7 Modal) */}
                        <div
                          onClick={() => setSelectedConsultation(true)}
                          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs relative cursor-pointer hover:border-emerald-400 transition"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -left-[19px] top-4 ring-4 ring-emerald-100"></span>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400">12 Janvier 2026</span>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                              Consultation
                            </span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 mt-1">Consultation Cardiologie</h4>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <User className="w-3 h-3 text-slate-400" />
                            Dr. Lyes Benmoussa
                          </p>
                        </div>

                        {/* 2. Rapport ECG de Repos */}
                        <div
                          onClick={() => triggerToast('Rapport ECG : Rythme sinusal régulier à 72 bpm.')}
                          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs relative cursor-pointer hover:border-amber-400 transition"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 absolute -left-[19px] top-4 ring-4 ring-amber-100"></span>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400">3 Février 2026</span>
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                              Radio / ECG
                            </span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 mt-1">Rapport ECG de Repos</h4>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            Cabinet de Cardiologie Hydra
                          </p>
                        </div>

                        {/* 3. Ordonnance Médicale */}
                        <div
                          onClick={() => triggerToast('Ordonnance : Co-Aprovel 150mg 1cp/j pendant 3 mois.')}
                          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs relative cursor-pointer hover:border-emerald-400 transition"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -left-[19px] top-4 ring-4 ring-emerald-100"></span>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400">10 Mars 2026</span>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                              Ordonnance
                            </span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 mt-1">Ordonnance Médicale</h4>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <User className="w-3 h-3 text-slate-400" />
                            Dr. Lyes Benmoussa
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* =================================================================== */}
              {/* ONGLET 3 : RECHERCHE DOCTEUR (Page 8 PDF)                           */}
              {/* =================================================================== */}
              {currentTab === 'medecins' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <h2 className="text-base font-black text-slate-900">Recherche Docteur</h2>
                    <p className="text-xs text-slate-500">Trouver un médecin ou cabinet en Algérie</p>
                  </div>

                  {/* Barre de recherche */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={doctorSearch}
                      onChange={(e) => setDoctorSearch(e.target.value)}
                      placeholder="Rechercher nom, cabinet..."
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Filtres par spécialité */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                    <button
                      onClick={() => setSelectedSpecialty('ALL')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'ALL' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Tous / الكل
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Cardiologue')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Cardiologue' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Cardiologue
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Endocrinologue')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Endocrinologue' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Endocrinologue
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Généraliste')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Généraliste' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Généraliste
                    </button>
                  </div>

                  {/* Sélecteur de Wilaya */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      WILAYA
                    </label>
                    <select
                      value={selectedWilaya}
                      onChange={(e) => setSelectedWilaya(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none"
                    >
                      <option value="ALL">Wilayas (Toutes)</option>
                      <option value="Alger">Alger (16)</option>
                      <option value="Constantine">Constantine (25)</option>
                      <option value="Sétif">Sétif (19)</option>
                      <option value="Oran">Oran (31)</option>
                    </select>
                  </div>

                  {/* Liste des médecins */}
                  <div className="space-y-3 pt-1">
                    {/* Dr. Lyes Benmoussa */}
                    {(selectedSpecialty === 'ALL' || selectedSpecialty === 'Cardiologue') && (
                      <div
                        onClick={() => {
                          setBookingDoctor({
                            name: 'Dr. Lyes Benmoussa',
                            specialty: 'Cardiologue',
                            specialtyAr: 'طبيب أمراض القلب',
                            location: 'Hydra, Alger',
                            fee: '3000 DA',
                            avatar: 'LB',
                          });
                        }}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between cursor-pointer hover:border-emerald-400 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                            LB
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</h4>
                            <p className="text-[11px] text-emerald-600 font-bold">Cardiologue / طبيب أمراض القلب</p>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              Hydra, Alger
                            </p>
                            <div className="text-[10px] text-amber-500 font-bold mt-1">
                              ★ 4.9 <span className="text-slate-400 font-normal">(128)</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-black text-emerald-600">3000 DA</div>
                      </div>
                    )}

                    {/* Dr. Amel Belhadj */}
                    {(selectedSpecialty === 'ALL' || selectedSpecialty === 'Endocrinologue') && (
                      <div
                        onClick={() => {
                          setBookingDoctor({
                            name: 'Dr. Amel Belhadj',
                            specialty: 'Endocrinologue',
                            specialtyAr: 'طبيبة غدد صماء وسكري',
                            location: 'Sidi Mabrouk, Constantine',
                            fee: '2500 DA',
                            avatar: 'AB',
                          });
                        }}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between cursor-pointer hover:border-emerald-400 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                            AB
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-900">Dr. Amel Belhadj</h4>
                            <p className="text-[11px] text-purple-600 font-bold">Endocrinologue / طبيبة غدد صماء وسكري</p>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              Sidi Mabrouk, Constantine
                            </p>
                            <div className="text-[10px] text-amber-500 font-bold mt-1">
                              ★ 4.8 <span className="text-slate-400 font-normal">(94)</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-black text-emerald-600">2500 DA</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* =================================================================== */}
              {/* ONGLET 3 : RADAR DES PHARMACIES DE GARDE (صيدليات الحراسة)            */}
              {/* =================================================================== */}
              {currentTab === 'pharmacies' && (
                <div className="space-y-3.5 animate-fadeIn">
                  {/* Titre */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-black text-slate-900 leading-tight">Radar des Pharmacies</h2>
                      <p className="text-[11px] text-slate-400">صيدليات الحراسة ومخزون الأدوية المتوفرة</p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Direct 24/24
                    </span>
                  </div>

                  {/* Barre de Recherche Médicament ou Pharmacie */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={pharmacySearch}
                      onChange={(e) => setPharmacySearch(e.target.value)}
                      placeholder="Chercher un médicament (Doliprane, Insuline...)"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
                    />
                  </div>

                  {/* Filtre Garde de nuit + Communes */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                    <button
                      onClick={() => setPharmacyNightOnly(!pharmacyNightOnly)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 flex items-center gap-1.5 ${
                        pharmacyNightOnly
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>🌙</span>
                      <span>Garde 24h/24 ({PHARMACIES_LIST.filter((p) => p.isNightGuard).length})</span>
                    </button>

                    {['ALL', 'Sétif Centre', 'El Eulma', 'Hydra (Alger)'].map((comm) => (
                      <button
                        key={comm}
                        onClick={() => setSelectedPharmacyCommune(comm)}
                        className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 ${
                          selectedPharmacyCommune === comm
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {comm === 'ALL' ? 'Toutes les zones' : comm}
                      </button>
                    ))}
                  </div>

                  {/* Liste des Pharmacies filtrées */}
                  <div className="space-y-3 pt-1">
                    {PHARMACIES_LIST.filter((p) => {
                      if (pharmacyNightOnly && !p.isNightGuard) return false;
                      if (selectedPharmacyCommune !== 'ALL' && !p.commune.includes(selectedPharmacyCommune)) return false;
                      if (pharmacySearch.trim()) {
                        const q = pharmacySearch.toLowerCase();
                        const matchName = p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q);
                        const matchMed = p.availableMeds.some((m) => m.toLowerCase().includes(q));
                        return matchName || matchMed;
                      }
                      return true;
                    }).map((p) => (
                      <div
                        key={p.id}
                        className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5 hover:border-emerald-400 transition"
                      >
                        {/* Haut carte */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-xs font-black text-slate-900">{p.name}</h3>
                              {p.isNightGuard && (
                                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-200">
                                  🌙 24h/24
                                </span>
                              )}
                              {p.chifa && (
                                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-200">
                                  Chifa
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium mt-0.5">{p.pharmacist}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">📍 {p.address}</p>
                          </div>
                          <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg shrink-0">
                            {p.distance}
                          </span>
                        </div>

                        {/* Médicaments en stock */}
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                            Médicaments vérifiés en stock :
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {p.availableMeds.map((med, mIdx) => (
                              <span
                                key={mIdx}
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                  pharmacySearch.trim() && med.toLowerCase().includes(pharmacySearch.toLowerCase())
                                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                                    : 'bg-white text-slate-700 border border-slate-200'
                                }`}
                              >
                                {med}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Actions : Appeler & Itinéraire */}
                        <div className="flex items-center gap-2 pt-1">
                          <a
                            href={`tel:${p.phone.replace(/\s+/g, '')}`}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Appeler ({p.phone})</span>
                          </a>

                          <button
                            onClick={() => triggerToast(`Itinéraire vers ${p.name.split('•')[0]} calculé.`)}
                            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition"
                          >
                            <MapPin className="w-3.5 h-3.5 text-slate-500" />
                            <span>Itinéraire</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =================================================================== */}
              {/* ONGLET 4 : PROFIL PATIENT                                           */}
              {/* =================================================================== */}
              {currentTab === 'profil' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs text-center space-y-2">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 font-black text-xl flex items-center justify-center mx-auto border-2 border-emerald-200">
                      {((activeUser?.firstName?.[0] || 'A') + (activeUser?.lastName?.[0] || 'B')).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">
                        {activeUser?.firstName || 'Ahmed'} {activeUser?.lastName || 'Benali'}
                      </h3>
                      <p className="text-xs text-slate-400">Dossier Médical Citoyen National</p>
                      <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold">
                        {activeUser?.isActive ? (
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">🟢 Compte Validé & Actif</span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">🟡 En attente de validation</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-3 border border-slate-200/80 divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Téléphone</span>
                      <span className="font-bold text-slate-800">{activeUser?.phone || '+213 555 12 34 56'}</span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Wilaya de résidence</span>
                      <span className="font-bold text-slate-800">{activeUser?.wilaya || 'Sétif (19)'}</span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Groupe Sanguin</span>
                      <span className="font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">{activeUser?.bloodGroup || 'O+'}</span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Protection Données (Loi 18-07)</span>
                      <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Conforme ANPDP</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setAuthStep('AUTH_PHONE')}
                    className="w-full py-3 bg-rose-50 text-rose-700 font-bold rounded-xl text-xs transition hover:bg-rose-100"
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>

            {/* Floating Action Button (FAB + en rouge/rose) */}
            <button
              onClick={() => {
                if (currentTab === 'accueil') setCurrentTab('dossier');
                else if (currentTab === 'dossier') setShowUploadModal(true);
                else if (currentTab === 'medecins') triggerToast('Recherchez un médecin ou choisissez une spécialité.');
              }}
              className="absolute right-5 bottom-16 w-12 h-12 rounded-full bg-gradient-to-tr from-rose-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-rose-300 hover:scale-105 transition active:scale-95 z-30"
            >
              <Plus className="w-6 h-6 stroke-[3]" />
            </button>

            {/* =================================================================== */}
            {/* BARRE DE NAVIGATION INFÉRIEURE À 4 ONGLETS (Accueil, Dossier, etc.) */}
            {/* =================================================================== */}
            <div className="h-16 bg-white border-t border-slate-200 flex items-center justify-around px-2 z-20 shrink-0">
              {/* 1. Accueil */}
              <button
                onClick={() => {
                  setCurrentTab('accueil');
                  setDossierFolder(null);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'accueil' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Home className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Accueil</span>
              </button>

              {/* 2. Dossier */}
              <button
                onClick={() => setCurrentTab('dossier')}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'dossier' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Folder className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Dossier</span>
              </button>

              {/* 3. Radar Pharmacies */}
              <button
                onClick={() => {
                  setCurrentTab('pharmacies');
                  setDossierFolder(null);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'pharmacies' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Activity className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Pharmacies</span>
              </button>

              {/* 4. Médecins */}
              <button
                onClick={() => {
                  setCurrentTab('medecins');
                  setDossierFolder(null);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'medecins' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Search className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Médecins</span>
              </button>

              {/* 4. Profil */}
              <button
                onClick={() => {
                  setCurrentTab('profil');
                  setDossierFolder(null);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'profil' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <User className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Profil</span>
              </button>
            </div>

            {/* =================================================================== */}
            {/* MODAL : DÉTAIL RAPPORT CONSULTATION CARDIOLOGIE (Page 7 PDF)        */}
            {/* =================================================================== */}
            {selectedConsultation && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
                <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-h-[85%] flex flex-col overflow-hidden shadow-2xl">
                  {/* Modal Header */}
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-black text-slate-900 text-sm">Consultation Cardiologie</h3>
                    <button
                      onClick={() => setSelectedConsultation(false)}
                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Document Contenu Médical Style Cabinet */}
                  <div className="p-5 overflow-y-auto space-y-3 font-mono text-[11px] text-slate-800 leading-relaxed bg-slate-50/50">
                    <div className="border-b border-slate-200 pb-2">
                      <p className="font-black text-slate-900">CABINET DE CARDIOLOGIE</p>
                      <p className="font-bold text-emerald-700">Dr. Lyes Benmoussa</p>
                      <p className="text-[10px] text-slate-500">Adresse: Hydra, Alger / Tél: 021 60 10 20</p>
                    </div>

                    <div className="space-y-1">
                      <p><strong>DATE:</strong> 12/01/2026</p>
                      <p><strong>PATIENT:</strong> Ahmed Benali (62 ans)</p>
                    </div>

                    <div className="space-y-1 pt-1">
                      <p className="font-bold text-slate-900">MOTIF: Bilan trimestriel cardiovasculaire.</p>
                      <p>- Examen clinique : État général excellent.</p>
                      <p>- Pression artérielle : stable à 12.5/8 (125/80 mmHg).</p>
                      <p>- Auscultation cardiaque : Bruits du cœur réguliers, pas de souffle.</p>
                      <p>- ECG : Rythme sinusal régulier à 72 bpm. Pas d'anomalie.</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200 text-slate-900 font-bold">
                      <p className="text-emerald-800">CONCLUSION :</p>
                      <p className="font-normal text-slate-700">
                        Hypertension bien contrôlée. Continuer le traitement actuel (Co-Aprovel 150mg). Prochain contrôle dans 3 mois.
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-3 border-t border-slate-100 flex gap-2 bg-white">
                    <button
                      onClick={() => {
                        setSelectedConsultation(false);
                        triggerToast('Téléchargement du rapport PDF en cours...');
                      }}
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Télécharger PDF</span>
                    </button>
                    <button
                      onClick={() => setSelectedConsultation(false)}
                      className="px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* =================================================================== */}
            {/* MODAL : PRISE DE RENDEZ-VOUS BOTTOM SHEET (Pages 9 & 10 PDF)        */}
            {/* =================================================================== */}
            {bookingDoctor && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-end justify-center animate-fadeIn">
                <div className="bg-white rounded-t-3xl w-full p-5 space-y-4 shadow-2xl max-h-[90%] overflow-y-auto">
                  {/* Petite poignée de tiroir */}
                  <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto -mt-1 mb-2"></div>

                  {/* Header Doctor */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {bookingDoctor.avatar}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{bookingDoctor.name}</h4>
                        <p className="text-[11px] text-emerald-600 font-bold">{bookingDoctor.specialty}</p>
                        <p className="text-xs font-black text-emerald-600 mt-0.5">{bookingDoctor.fee}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setBookingDoctor(null)}
                      className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 1. CHOISIR LE JOUR */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-700">
                      1. CHOISIR LE JOUR / اختر اليوم
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        { day: 'SAM', num: '28' },
                        { day: 'DIM', num: '29' },
                        { day: 'LUN', num: '30' },
                        { day: 'MAR', num: '1' },
                        { day: 'MER', num: '2' },
                      ].map((d) => {
                        const key = `${d.day} ${d.num}`;
                        const isSelected = selectedDay === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedDay(key)}
                            className={`py-2 rounded-xl text-center border transition ${
                              isSelected
                                ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <span className="block text-[10px] font-bold">{d.day}</span>
                            <span className="block text-sm font-black">{d.num}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. CHOISIR L'HEURE */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-700">
                      2. CHOISIR L'HEURE / اختر التوقيت
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {/* 09:00 */}
                      <button
                        type="button"
                        onClick={() => setSelectedTime('09:00')}
                        className={`py-2.5 rounded-xl font-bold transition border ${
                          selectedTime === '09:00'
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        09:00
                      </button>

                      {/* 10:30 (Plein) */}
                      <button
                        type="button"
                        disabled
                        className="py-2.5 rounded-xl font-bold text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed opacity-60"
                      >
                        10:30 (Plein)
                      </button>

                      {/* 14:00 */}
                      <button
                        type="button"
                        onClick={() => setSelectedTime('14:00')}
                        className={`py-2.5 rounded-xl font-bold transition border ${
                          selectedTime === '14:00'
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        14:00
                      </button>

                      {/* 15:30 (Plein) */}
                      <button
                        type="button"
                        disabled
                        className="py-2.5 rounded-xl font-bold text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed opacity-60"
                      >
                        15:30 (Plein)
                      </button>
                    </div>
                  </div>

                  {/* Bouton de confirmation */}
                  <button
                    onClick={async () => {
                      const docName = bookingDoctor.name;
                      try {
                        if (localStorage.getItem('sihati_token')) {
                          await api.post('/appointments', {
                            doctorId: bookingDoctor.id || 1,
                            appointmentDate: new Date(Date.now() + 86400000).toISOString(),
                            reason: `Consultation ${bookingDoctor.specialty} (${selectedDay} à ${selectedTime})`,
                          });
                        }
                      } catch {
                        // Graceful fallback in demo mode
                      }
                      setBookingDoctor(null);
                      triggerToast(`Rendez-vous confirmé avec ${docName} pour le ${selectedDay} à ${selectedTime} !`);
                    }}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition shadow-md shadow-emerald-100 mt-2"
                  >
                    Demander le Rendez-vous
                  </button>
                </div>
              </div>
            )}

            {/* MODAL AJOUT DOCUMENT RAPIDE */}
            {showUploadModal && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
                <div className="bg-white rounded-3xl w-full p-5 space-y-4 shadow-2xl text-center">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Numériser un Document</h3>
                    <p className="text-[11px] text-slate-400">Scanner avec l'appareil photo ou importer un fichier</p>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={async () => {
                        try {
                          if (localStorage.getItem('sihati_token')) {
                            await api.post('/patients/me/documents', {
                              title: `Scan Rapide (${new Date().toLocaleDateString('fr-FR')})`,
                              documentType: 'REPORT',
                            });
                          }
                        } catch {
                          // Fallback
                        }
                        setShowUploadModal(false);
                        triggerToast('Appareil photo activé : Document enregistré dans votre dossier Cloud.');
                      }}
                      className="w-full py-3 bg-emerald-500 text-white font-bold rounded-xl text-xs"
                    >
                      Prendre une photo (Scan rapide)
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          if (localStorage.getItem('sihati_token')) {
                            await api.post('/patients/me/documents', {
                              title: `Bilan & Analyses PDF (${new Date().toLocaleDateString('fr-FR')})`,
                              documentType: 'LAB_RESULT',
                            });
                          }
                        } catch {
                          // Fallback
                        }
                        setShowUploadModal(false);
                        triggerToast('Document PDF importé et archivé dans votre dossier Cloud.');
                      }}
                      className="w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
                    >
                      Sélectionner un fichier (PDF / JPG)
                    </button>
                  </div>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="text-[11px] text-slate-400 font-bold hover:underline"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer link to switch back */}
      <div className="mt-4 text-center text-xs text-slate-400">
        REAYATI Mobile Companion • رعايتي • Prototype conforme aux maquettes
      </div>
    </div>
  );
}
