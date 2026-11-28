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

export default function MobilePatientCompanionPage() {
  // Navigation states: 'AUTH_PHONE' | 'AUTH_OTP' | 'MAIN'
  const [authStep, setAuthStep] = useState<'AUTH_PHONE' | 'AUTH_OTP' | 'MAIN'>('AUTH_PHONE');
  const [phoneNumber, setPhoneNumber] = useState('555 12 34 56');
  const [otpDigits, setOtpDigits] = useState(['1', '2', '3', '4', '5', '6']);

  // Tabs within MAIN: 'accueil' | 'dossier' | 'medecins' | 'profil'
  const [currentTab, setCurrentTab] = useState<'accueil' | 'dossier' | 'medecins' | 'profil'>('accueil');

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

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthStep('AUTH_OTP');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthStep('MAIN');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 font-sans">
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
        {/* ÉCRAN 1 : NUMÉRO DE TÉLÉPHONE (Page 1 PDF)                              */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_PHONE' && (
          <div className="flex-1 flex flex-col justify-center px-6 py-8 text-center animate-fadeIn">
            <div className="my-auto space-y-6">
              {/* Logo Cyan */}
              <div className="w-20 h-20 mx-auto rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-500 shadow-sm">
                <Plus className="w-10 h-10 stroke-[2.5]" />
              </div>

              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">SIHATI</h1>
                <p className="text-xs text-slate-500 mt-2 max-w-[260px] mx-auto leading-relaxed">
                  Votre compagnon médical numérique algérien. Simple. Sécurisé. Toujours avec vous.
                </p>
              </div>

              <form onSubmit={handlePhoneSubmit} className="space-y-4 pt-2">
                <div className="text-start">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    NUMÉRO DE TÉLÉPHONE / رقم الهاتف
                  </label>
                  <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-sky-500">
                    <span className="px-3.5 py-3 text-xs font-bold text-slate-700 bg-slate-50 border-r border-slate-200">
                      +213 ▾
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="555 12 34 56"
                      className="w-full px-3.5 py-3 text-sm font-semibold text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Nous vous enverrons un code OTP de confirmation par SMS.
                </p>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-sm transition shadow-md shadow-sky-100"
                >
                  Continuer
                </button>
              </form>
            </div>

            <p className="text-[10px] text-slate-400 pt-4">
              Plateforme Santé Algérie • Protection Données Loi 18-07
            </p>
          </div>
        )}

        {/* ======================================================================= */}
        {/* ÉCRAN 2 : SAISIR LE CODE OTP REÇU (Page 2 PDF)                          */}
        {/* ======================================================================= */}
        {authStep === 'AUTH_OTP' && (
          <div className="flex-1 flex flex-col justify-center px-6 py-8 text-center animate-fadeIn">
            <div className="my-auto space-y-6">
              {/* Logo Cyan */}
              <div className="w-20 h-20 mx-auto rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-500 shadow-sm">
                <Plus className="w-10 h-10 stroke-[2.5]" />
              </div>

              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">SIHATI</h1>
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
                        className="w-11 h-13 border-2 border-slate-200 bg-white rounded-xl flex items-center justify-center text-lg font-black text-sky-600 shadow-xs"
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  Entrez le code <span className="font-bold text-sky-600">123456</span> pour tester la démonstration.
                </p>

                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-sm transition shadow-md shadow-sky-100"
                  >
                    Vérifier et Se Connecter
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthStep('AUTH_PHONE')}
                    className="w-full py-3 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-xl text-xs transition"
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
                  {/* Header Patient */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-sky-100 text-sky-700 font-black flex items-center justify-center text-sm shadow-xs border border-sky-200">
                        AB
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400 font-medium">Saha, Bienvenue / مرحبا</p>
                        <h2 className="text-base font-black text-slate-900 leading-tight">Ahmed Benali</h2>
                      </div>
                    </div>
                    <button
                      onClick={() => triggerToast('Aucune nouvelle notification.')}
                      className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-xs relative"
                    >
                      <Bell className="w-4 h-4" />
                      <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-white"></span>
                    </button>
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
                      <div className="flex items-center gap-1.5 text-sky-500 text-[11px] font-bold">
                        <Droplet className="w-3.5 h-3.5 fill-sky-500" />
                        <span>Glycémie à jeun</span>
                      </div>
                      <div className="text-xl font-black text-slate-900 mt-1">0.98 <span className="text-xs font-bold text-slate-400">g/L</span></div>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                        Normal
                      </span>
                    </div>
                  </div>

                  {/* Prochain Rendez-vous */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Prochain Rendez-vous / الموعد المقبل
                    </h3>
                    <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</h4>
                        <p className="text-[11px] text-sky-600 font-bold mt-0.5">Cardiologue / طبيب أمراض القلب</p>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          Hydra, Alger
                        </p>
                      </div>
                      <div className="bg-sky-50 border border-sky-100 rounded-xl px-3 py-2 text-center text-sky-800">
                        <span className="block text-xs font-black uppercase">MER 27</span>
                        <span className="block text-[10px] font-bold text-sky-600">10:00 AM</span>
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
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                            <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-2">
                              <Activity className="w-5 h-5" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition">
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
                        className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center cursor-pointer hover:border-sky-500 hover:bg-sky-50/50 transition space-y-1"
                      >
                        <UploadCloud className="w-6 h-6 text-sky-500 mx-auto" />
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
                      <div className="space-y-3 relative before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-sky-200 pl-6">
                        {/* 1. Consultation Cardiologie (Cliquer ouvre Page 7 Modal) */}
                        <div
                          onClick={() => setSelectedConsultation(true)}
                          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs relative cursor-pointer hover:border-sky-400 transition"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 absolute -left-[19px] top-4 ring-4 ring-sky-100"></span>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400">12 Janvier 2026</span>
                            <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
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
                          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs relative cursor-pointer hover:border-sky-400 transition"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 absolute -left-[19px] top-4 ring-4 ring-sky-100"></span>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400">10 Mars 2026</span>
                            <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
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
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Filtres par spécialité */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                    <button
                      onClick={() => setSelectedSpecialty('ALL')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'ALL' ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Tous / الكل
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Cardiologue')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Cardiologue' ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Cardiologue
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Endocrinologue')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Endocrinologue' ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Endocrinologue
                    </button>
                    <button
                      onClick={() => setSelectedSpecialty('Généraliste')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        selectedSpecialty === 'Généraliste' ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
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
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between cursor-pointer hover:border-sky-400 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                            LB
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-900">Dr. Lyes Benmoussa</h4>
                            <p className="text-[11px] text-sky-600 font-bold">Cardiologue / طبيب أمراض القلب</p>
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
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between cursor-pointer hover:border-sky-400 transition"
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
              {/* ONGLET 4 : PROFIL PATIENT                                           */}
              {/* =================================================================== */}
              {currentTab === 'profil' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs text-center space-y-2">
                    <div className="w-16 h-16 rounded-full bg-sky-100 text-sky-700 font-black text-xl flex items-center justify-center mx-auto border-2 border-sky-200">
                      AB
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Ahmed Benali</h3>
                      <p className="text-xs text-slate-400">Né le 14/05/1964 (62 ans)</p>
                      <p className="text-xs font-mono text-sky-600 font-semibold mt-1">N° Chifa : 1964 1605 2800 4512</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-3 border border-slate-200/80 divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Téléphone</span>
                      <span className="font-bold text-slate-800">+213 555 12 34 56</span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-slate-500">Wilaya de résidence</span>
                      <span className="font-bold text-slate-800">Alger (16)</span>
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
                  currentTab === 'accueil' ? 'text-sky-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Home className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Accueil</span>
              </button>

              {/* 2. Dossier */}
              <button
                onClick={() => setCurrentTab('dossier')}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'dossier' ? 'text-sky-500' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Folder className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[10px] font-bold">Dossier</span>
              </button>

              {/* 3. Médecins */}
              <button
                onClick={() => {
                  setCurrentTab('medecins');
                  setDossierFolder(null);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  currentTab === 'medecins' ? 'text-sky-500' : 'text-slate-400 hover:text-slate-600'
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
                  currentTab === 'profil' ? 'text-sky-500' : 'text-slate-400 hover:text-slate-600'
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
                      <p className="font-bold text-sky-700">Dr. Lyes Benmoussa</p>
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
                      <p className="text-sky-800">CONCLUSION :</p>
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
                      className="flex-1 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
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
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {bookingDoctor.avatar}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{bookingDoctor.name}</h4>
                        <p className="text-[11px] text-sky-600 font-bold">{bookingDoctor.specialty}</p>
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
                                ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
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
                    onClick={() => {
                      setBookingDoctor(null);
                      triggerToast(`Rendez-vous confirmé avec ${bookingDoctor.name} pour le ${selectedDay} à ${selectedTime} !`);
                    }}
                    className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition shadow-md shadow-sky-100 mt-2"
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
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Numériser un Document</h3>
                    <p className="text-[11px] text-slate-400">Scanner avec l'appareil photo ou importer un fichier</p>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setShowUploadModal(false);
                        triggerToast('Appareil photo activé : Document scanné avec succès.');
                      }}
                      className="w-full py-3 bg-sky-500 text-white font-bold rounded-xl text-xs"
                    >
                      Prendre une photo (Scan rapide)
                    </button>
                    <button
                      onClick={() => {
                        setShowUploadModal(false);
                        triggerToast('Document PDF importé avec succès dans le dossier.');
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
        SIHATI Mobile Companion • Prototype conforme aux maquettes
      </div>
    </div>
  );
}
