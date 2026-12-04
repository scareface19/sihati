'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useLanguage, type Language } from '@/lib/i18n';
import {
  Lock,
  LogIn,
  Stethoscope,
  Shield,
  Pill,
  AlertCircle,
  Loader2,
  X,
  Smartphone,
  Activity,
  Eye,
  EyeOff,
  CheckCircle2,
  Building2,
  FileCheck2,
  ArrowRight,
  Mail,
} from 'lucide-react';

const LOGIN_COPY: Record<
  Language,
  {
    brandSub: string;
    heroTitle: string;
    heroDesc: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    infraSecured: string;
    countryTag: string;
    authBadge: string;
    formTitle: string;
    formSubtitle: string;
    authRequiredMsg: string;
    pendingValidationMsg: string;
    invalidCredsMsg: string;
    demoErrorPrefix: string;
    closeAlertLabel: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    showPassLabel: string;
    hidePassLabel: string;
    submitBtn: string;
    demoTitle: string;
    demoSub: string;
    roleDoctor: string;
    roleDoctorSub: string;
    rolePharmacy: string;
    rolePharmacySub: string;
    roleLab: string;
    roleLabSub: string;
    roleAdmin: string;
    roleAdminSub: string;
    patientBannerTitle: string;
    patientBannerDesc: string;
    newProText: string;
    createAccountLink: string;
    lawFooter: string;
  }
> = {
  ar: {
    brandSub: 'الملف الطبي الرقمي الوطني',
    heroTitle: 'البوابة الوطنية الموحدة لمهنيي الصحة',
    heroDesc:
      'ولوج آمن إلى الملفات الطبية، الاستشارات، الوصفات الإلكترونية ونتائج التحاليل عبر كامل التراب الوطني.',
    pillar1Title: 'الامتثال للقانون 18-07',
    pillar1Desc: 'تشفير شامل وموافقة المريض المؤقتة برمز OTP (ساعتان).',
    pillar2Title: 'منظومة مترابطة',
    pillar2Desc: 'تواصل فوري بين الأطباء والصيادلة والمخابر والهيئات الصحية.',
    pillar3Title: 'التتبع والتدقيق',
    pillar3Desc: 'كل عملية ولوج أو وصفة أو صرف دواء مؤرخة وقابلة للتحقق.',
    infraSecured: 'بنية تحتية مؤمنة',
    countryTag: 'الجزائر · DZ',
    authBadge: 'مصادقة مؤمنة',
    formTitle: 'تسجيل الدخول إلى فضائك',
    formSubtitle: 'قم بتسجيل الدخول باستخدام بريدك المهني أو رقم الهاتف.',
    authRequiredMsg: 'يرجى تسجيل الدخول للوصول إلى هذه الصفحة المحمية.',
    pendingValidationMsg: 'حسابك في انتظار التفعيل والمصادقة من طرف الإدارة.',
    invalidCredsMsg: 'بيانات الدخول غير صحيحة',
    demoErrorPrefix: 'خطأ في الدخول التجريبي',
    closeAlertLabel: 'إغلاق التنبيه',
    identifierLabel: 'المعرّف (البريد الإلكتروني أو الهاتف)',
    identifierPlaceholder: 'dr.ali@sihati.dz أو 0550123456',
    passwordLabel: 'كلمة المرور',
    showPassLabel: 'إظهار كلمة المرور',
    hidePassLabel: 'إخفاء كلمة المرور',
    submitBtn: 'تسجيل الدخول',
    demoTitle: 'دخول تجريبي سريع (نقرة واحدة)',
    demoSub: 'البوابات المهنية',
    roleDoctor: 'طبيب',
    roleDoctorSub: 'الملفات والعلاج',
    rolePharmacy: 'صيدلية',
    rolePharmacySub: 'الوصفات الطبية',
    roleLab: 'مخبر',
    roleLabSub: 'التحاليل والذكاء',
    roleAdmin: 'إدارة',
    roleAdminSub: 'الحوكمة والرقابة',
    patientBannerTitle: 'هل أنت مريض؟ فضاء تطبيق رعايتي',
    patientBannerDesc: 'تصفح ملفك الطبي، دفتر التلقيح ورمز الموافقة المؤقت OTP.',
    newProText: 'مهني صحة جديد؟',
    createAccountLink: 'إنشاء حساب',
    lawFooter: 'حماية المعطيات · القانون 18-07',
  },
  fr: {
    brandSub: 'Dossier Médical Numérique National',
    heroTitle: 'Portail Professionnel de Santé Unifié',
    heroDesc:
      "Accédez en toute sécurité aux dossiers médicaux, consultations, ordonnances électroniques et résultats d'analyses sur l'ensemble du territoire national.",
    pillar1Title: 'Conformité Loi 18-07',
    pillar1Desc: 'Chiffrement bout-en-bout et consentement patient temporisé par code OTP (2h).',
    pillar2Title: 'Écosystème Interopérable',
    pillar2Desc: 'Médecins, pharmaciens, laboratoires et autorités sanitaires connectés en temps réel.',
    pillar3Title: 'Traçabilité & Audit',
    pillar3Desc: 'Chaque accès, prescription et dispensation est horodaté et vérifiable.',
    infraSecured: 'Infrastructure sécurisée',
    countryTag: 'Algérie · DZ',
    authBadge: 'Authentification sécurisée',
    formTitle: 'Connexion à votre espace',
    formSubtitle: 'Identifiez-vous avec votre email professionnel ou numéro de téléphone.',
    authRequiredMsg: 'Veuillez vous connecter pour accéder à cette section protégée.',
    pendingValidationMsg: 'Votre compte est en attente de validation par un administrateur.',
    invalidCredsMsg: 'Identifiants invalides',
    demoErrorPrefix: 'Erreur de connexion démo',
    closeAlertLabel: "Fermer l'alerte",
    identifierLabel: 'Identifiant (Email ou Téléphone)',
    identifierPlaceholder: 'dr.ali@sihati.dz ou 0550123456',
    passwordLabel: 'Mot de passe',
    showPassLabel: 'Afficher le mot de passe',
    hidePassLabel: 'Masquer le mot de passe',
    submitBtn: 'Se connecter',
    demoTitle: 'Accès Démonstration (1 clic)',
    demoSub: 'Portails Métiers',
    roleDoctor: 'Médecin',
    roleDoctorSub: 'Dossiers & Soins',
    rolePharmacy: 'Pharmacie',
    rolePharmacySub: 'Ordonnances',
    roleLab: 'Laboratoire',
    roleLabSub: 'Analyses & IA',
    roleAdmin: 'Admin',
    roleAdminSub: 'Gouvernance',
    patientBannerTitle: 'Vous êtes Patient ? Espace Mobile Reayati',
    patientBannerDesc: 'Consultez votre dossier, carnet vaccinal et code OTP temporaire.',
    newProText: 'Nouveau professionnel ?',
    createAccountLink: 'Créer un compte',
    lawFooter: 'Protection des données · Loi 18-07',
  },
  en: {
    brandSub: 'National Digital Medical Record',
    heroTitle: 'Unified Healthcare Professional Portal',
    heroDesc:
      'Securely access medical records, consultations, electronic prescriptions, and laboratory results nationwide.',
    pillar1Title: 'Law 18-07 Compliance',
    pillar1Desc: 'End-to-end encryption and time-limited patient OTP consent (2h).',
    pillar2Title: 'Interoperable Ecosystem',
    pillar2Desc: 'Doctors, pharmacists, laboratories, and health authorities connected in real time.',
    pillar3Title: 'Traceability & Audit',
    pillar3Desc: 'Every access, prescription, and dispensing action is timestamped and verifiable.',
    infraSecured: 'Secured Infrastructure',
    countryTag: 'Algeria · DZ',
    authBadge: 'Secure Authentication',
    formTitle: 'Sign in to your portal',
    formSubtitle: 'Sign in using your professional email or phone number.',
    authRequiredMsg: 'Please sign in to access this protected section.',
    pendingValidationMsg: 'Your account is pending administrator approval.',
    invalidCredsMsg: 'Invalid credentials',
    demoErrorPrefix: 'Demo login error',
    closeAlertLabel: 'Dismiss alert',
    identifierLabel: 'Identifier (Email or Phone)',
    identifierPlaceholder: 'dr.ali@sihati.dz or 0550123456',
    passwordLabel: 'Password',
    showPassLabel: 'Show password',
    hidePassLabel: 'Hide password',
    submitBtn: 'Sign In',
    demoTitle: 'Quick Demo Access (1-click)',
    demoSub: 'Professional Portals',
    roleDoctor: 'Doctor',
    roleDoctorSub: 'Records & Care',
    rolePharmacy: 'Pharmacy',
    rolePharmacySub: 'Prescriptions',
    roleLab: 'Laboratory',
    roleLabSub: 'Labs & AI',
    roleAdmin: 'Admin',
    roleAdminSub: 'Governance',
    patientBannerTitle: 'Are you a Patient? Reayati Mobile Space',
    patientBannerDesc: 'View your medical record, vaccination card, and temporary OTP code.',
    newProText: 'New professional?',
    createAccountLink: 'Create an account',
    lawFooter: 'Data Protection · Law 18-07',
  },
};

function LoginFormContent() {
  const { login, user } = useAuth();
  const { language, setLanguage, dir } = useLanguage();
  const copy = LOGIN_COPY[language] || LOGIN_COPY.ar;

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const reason = searchParams.get('reason');

  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getRedirectForRole = (role: string, targetRedirect: string | null) => {
    if (role === 'ADMIN') {
      if (targetRedirect && targetRedirect.startsWith('/admin')) return targetRedirect;
      return '/admin';
    }
    if (role === 'DOCTOR') {
      if (targetRedirect && !targetRedirect.startsWith('/admin')) return targetRedirect;
      return '/dashboard';
    }
    if (role === 'PHARMACY') {
      if (targetRedirect && targetRedirect.startsWith('/pharmacies')) return targetRedirect;
      return '/pharmacies';
    }
    if (role === 'LABORATORY') {
      if (targetRedirect && targetRedirect.startsWith('/patients')) return targetRedirect;
      return '/patients';
    }
    if (targetRedirect) return targetRedirect;
    return '/mobile';
  };

  if (user) {
    const dest = getRedirectForRole(user.role, redirect);
    router.replace(dest);
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(phoneOrEmail, password);
      if (loggedUser.isActive === false) {
        setError(copy.pendingValidationMsg);
        return;
      }
      router.push(getRedirectForRole(loggedUser.role, redirect));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : copy.invalidCredsMsg;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (email: string, roleName: string) => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, 'password123');
      if (loggedUser.isActive === false) {
        setError(copy.pendingValidationMsg);
        return;
      }
      router.push(getRedirectForRole(loggedUser.role, redirect));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : `${copy.demoErrorPrefix} (${roleName})`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={dir}
      className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 flex items-center justify-center px-4 py-10 sm:py-14"
    >
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200/80 shadow-2xl shadow-slate-200/60 overflow-hidden">
        {/* Institutional Branding & Trust Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -end-24 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -start-24 w-64 h-64 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 mb-8">
              <img
                src="/images/reayati-logo.png"
                alt="Reayati Logo"
                className="w-11 h-11 rounded-xl object-contain bg-white p-1 shadow-sm"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-tight text-white">Reayati</span>
                  <span className="text-sm font-bold text-emerald-300" dir="rtl">رعايتي</span>
                </div>
                <p className="text-[11px] font-medium text-emerald-100/80 tracking-wide">
                  {copy.brandSub}
                </p>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight mb-4">
              {copy.heroTitle}
            </h1>
            <p className="text-sm text-emerald-100/85 leading-relaxed mb-8">
              {copy.heroDesc}
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Shield className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide">
                    {copy.pillar1Title}
                  </h3>
                  <p className="text-xs text-emerald-100/75 mt-0.5">
                    {copy.pillar1Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide">
                    {copy.pillar2Title}
                  </h3>
                  <p className="text-xs text-emerald-100/75 mt-0.5">
                    {copy.pillar2Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/25 flex items-center justify-center shrink-0 mt-0.5">
                  <FileCheck2 className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide">
                    {copy.pillar3Title}
                  </h3>
                  <p className="text-xs text-emerald-100/75 mt-0.5">
                    {copy.pillar3Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-emerald-100/80">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              {copy.infraSecured}
            </span>
            <span className="font-semibold text-emerald-200">{copy.countryTag}</span>
          </div>
        </div>

        {/* Login Form & Demo Portal */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              {copy.authBadge}
            </div>

            <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-[11px] font-bold">
              {(['ar', 'fr', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang === 'ar' ? 'عربي' : lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {copy.formTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {copy.formSubtitle}
            </p>
          </div>

          {reason === 'auth' && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{copy.authRequiredMsg}</span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                {error}
              </span>
              <button
                type="button"
                onClick={() => setError('')}
                className="p-1 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                aria-label={copy.closeAlertLabel}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-bold text-slate-700 tracking-wide mb-1.5"
              >
                {copy.identifierLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder={copy.identifierPlaceholder}
                  className="w-full ps-10 pe-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-slate-700 tracking-wide mb-1.5"
              >
                {copy.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-10 pe-11 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? copy.hidePassLabel : copy.showPassLabel}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{copy.submitBtn}</span>
            </button>
          </form>

          {/* 1-Click Professional Demo Access */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 tracking-wide">
                {copy.demoTitle}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {copy.demoSub}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemoLogin('dr.ali@sihati.dz', copy.roleDoctor)}
                className="group p-3 bg-white hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-xl flex flex-col items-center text-center gap-1.5 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">{copy.roleDoctor}</span>
                <span className="text-[10px] text-slate-400">{copy.roleDoctorSub}</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemoLogin('pharmacie@sihati.dz', copy.rolePharmacy)}
                className="group p-3 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl flex flex-col items-center text-center gap-1.5 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Pill className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">{copy.rolePharmacy}</span>
                <span className="text-[10px] text-slate-400">{copy.rolePharmacySub}</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemoLogin('labo@sihati.dz', copy.roleLab)}
                className="group p-3 bg-white hover:bg-cyan-50/70 border border-slate-200 hover:border-cyan-300 rounded-xl flex flex-col items-center text-center gap-1.5 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Activity className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">{copy.roleLab}</span>
                <span className="text-[10px] text-slate-400">{copy.roleLabSub}</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemoLogin('admin@sihati.dz', copy.roleAdmin)}
                className="group p-3 bg-white hover:bg-purple-50/70 border border-slate-200 hover:border-purple-300 rounded-xl flex flex-col items-center text-center gap-1.5 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">{copy.roleAdmin}</span>
                <span className="text-[10px] text-slate-400">{copy.roleAdminSub}</span>
              </button>
            </div>

            {/* Dedicated Patient Mobile App Card */}
            <Link
              href="/mobile"
              className="mt-3 p-3.5 bg-slate-50 hover:bg-teal-50/60 border border-slate-200 hover:border-teal-300 rounded-xl flex items-center justify-between gap-3 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {copy.patientBannerTitle}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {copy.patientBannerDesc}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-all shrink-0" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {copy.newProText}{' '}
              <Link href="/register" className="text-emerald-600 font-bold hover:underline">
                {copy.createAccountLink}
              </Link>
            </span>
            <span className="text-slate-400">{copy.lawFooter}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
