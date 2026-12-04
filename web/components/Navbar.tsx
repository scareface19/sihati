'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import LanguageSwitcher from './LanguageSwitcher';
import NotificationCenter from './NotificationCenter';
import {
  Activity,
  Shield,
  FileText,
  User,
  Calendar,
  Users,
  MapPin,
  Pill,
  AlertTriangle,
  LogIn,
  UserPlus,
  LogOut,
  CreditCard,
  Stethoscope,
  Plus,
  Sparkles,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

export default function Navbar() {
  const { t, dir } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-xs" dir={dir}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img
            src="/images/reayati-logo.png"
            alt="رعايتي • Reayati"
            className="w-12 h-12 rounded-xl object-cover shadow-sm border border-emerald-100 group-hover:scale-105 transition"
          />
          <div className="whitespace-nowrap">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black text-slate-900 tracking-tight">{t.brand.name}</span>
              <span className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider">{t.brand.enName}</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium hidden 2xl:block">{t.brand.tagline}</p>
          </div>
        </Link>

        {/* ========================================================= */}
        {/* NAVIGATION DYNAMIQUE SELON L'ÉTAT D'AUTHENTIFICATION     */}
        {/* ========================================================= */}
        <nav className="hidden lg:flex items-center gap-3.5 text-xs font-bold text-slate-700 whitespace-nowrap">
          {isAuthenticated && user ? (
            /* MENU APRÈS AUTHENTIFICATION (SELON LE RÔLE) */
            <>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200 font-bold transition flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-purple-600" />
                  <span>لوحة الإدارة (Admin)</span>
                </Link>
              )}

              {(user.role === 'DOCTOR' || user.role === 'ADMIN') && (
                <>
                  <Link href="/dashboard" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.nav.dashboard}</span>
                  </Link>
                  <Link
                    href="/prescriptions/new"
                    className="hover:text-emerald-700 transition text-emerald-700 font-extrabold flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.nav.prescriptions}</span>
                  </Link>
                  <Link href="/patients" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t.nav.patients}</span>
                  </Link>
                  <Link href="/appointments" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t.nav.appointments}</span>
                  </Link>
                  <Link href="/peer-community" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t.nav.community}</span>
                  </Link>
                  <Link href="/pharmacies-radar" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.nav.pharmacies}</span>
                  </Link>
                  <Link href="/traceability" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{dir === 'rtl' ? 'تتبع الأدوية' : 'Traçabilité'}</span>
                  </Link>
                </>
              )}

              {user.role === 'PHARMACY' && (
                <>
                  <Link
                    href="/pharmacies"
                    className="text-emerald-700 font-extrabold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 transition flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Pill className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{dir === 'rtl' ? 'صيدليتي والمخزون' : 'Mon Officine & Stocks'}</span>
                  </Link>
                  <Link href="/prescriptions/new" className="hover:text-emerald-700 transition flex items-center gap-1.5 whitespace-nowrap">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dir === 'rtl' ? 'صرف الوصفات' : 'Délivrance Ordonnances'}</span>
                  </Link>
                  <Link href="/patients" className="hover:text-emerald-700 transition flex items-center gap-1.5 whitespace-nowrap">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dir === 'rtl' ? 'سجل المرضى' : 'Dossiers Patients'}</span>
                  </Link>
                  <Link href="/traceability" className="hover:text-emerald-700 transition flex items-center gap-1.5 whitespace-nowrap">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{dir === 'rtl' ? 'تتبع الأدوية' : 'Traçabilité'}</span>
                  </Link>
                </>
              )}

              {user.role === 'LABORATORY' && (
                <>
                  <Link
                    href="/patients"
                    className="text-indigo-700 font-extrabold bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 transition flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Activity className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{dir === 'rtl' ? 'سجل المرضى (إيداع التحاليل)' : 'Dossiers Patients (Labo)'}</span>
                  </Link>
                  <Link href="/patients/1" className="hover:text-indigo-700 transition flex items-center gap-1.5 whitespace-nowrap">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dir === 'rtl' ? 'إيداع تحليل / أشعة' : 'Déposer Analyse / Radio'}</span>
                  </Link>
                </>
              )}

              {user.role === 'PATIENT' && (
                <>
                  <Link href="/patients/1" className="hover:text-emerald-700 transition text-emerald-700 font-extrabold flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{dir === 'rtl' ? 'ملفي الطبي الموحد' : 'Mon Dossier Médical'}</span>
                  </Link>
                  <Link href="/emergency-card" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dir === 'rtl' ? 'بطاقتي الصحية الرقمية 3D' : 'Ma Carte 3D'}</span>
                  </Link>
                  <Link href="/appointments" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dir === 'rtl' ? 'مواعيدي' : 'Rendez-vous'}</span>
                  </Link>
                  <Link href="/pharmacies-radar" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.nav.pharmacies}</span>
                  </Link>
                  <Link href="/traceability" className="hover:text-emerald-700 transition flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{dir === 'rtl' ? 'فحص أصالة الدواء' : 'Vérifier mon Médicament'}</span>
                  </Link>
                </>
              )}
            </>
          ) : (
            /* MENU PUBLIC AVANT AUTHENTIFICATION (ÉPURÉ — MANIFESTATION PRO) */
            <>
              <Link href="/" className="hover:text-emerald-700 transition px-2 py-1">
                {t.nav.home}
              </Link>
              <Link
                href="/pharmacies-radar"
                className="text-emerald-700 font-bold hover:text-emerald-800 transition flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200"
              >
                <Pill className="w-3.5 h-3.5 text-emerald-600" />
                <span>{dir === 'rtl' ? 'رادار الصيدليات' : 'Pharmacies'}</span>
              </Link>
              <Link href="/#about" className="hover:text-emerald-700 transition px-2 py-1">
                {dir === 'rtl' ? 'عن رعايتي' : 'À propos'}
              </Link>
            </>
          )}
        </nav>

        {/* Language Switcher + Notification Center (auth only) + User Profile + Action Buttons */}
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <LanguageSwitcher />

          {isAuthenticated && user ? (
            /* Utilisateur connecté : cloche notifications + badge rôle + bouton déconnexion */
            <div className="flex items-center gap-2">
              <NotificationCenter />
              <span className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 hidden md:inline-flex items-center gap-1.5">
                {user.role === 'DOCTOR' ? (
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                ) : user.role === 'ADMIN' ? (
                  <Shield className="w-3.5 h-3.5 text-purple-600" />
                ) : user.role === 'PHARMACY' ? (
                  <Pill className="w-3.5 h-3.5 text-teal-600" />
                ) : (
                  <User className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>
                  {user.role === 'DOCTOR'
                    ? 'Dr. '
                    : user.role === 'ADMIN'
                    ? 'Admin: '
                    : user.role === 'PHARMACY'
                    ? 'Officine: '
                    : user.role === 'LABORATORY'
                    ? 'Labo: '
                    : ''}
                  {user.firstName}
                </span>
              </span>
              <button
                onClick={logout}
                className="px-3 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 rounded-xl text-xs font-bold transition border border-slate-200 flex items-center gap-1.5"
                title={t.nav.logout}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.nav.logout}</span>
              </button>
            </div>
          ) : (
            /* Utilisateur non connecté : boutons de connexion et d'inscription */
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/mobile"
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-bold transition border border-sky-200 whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 text-sky-600" />
                <span>{dir === 'rtl' ? 'تطبيق المريض' : 'App Mobile'}</span>
              </Link>
              <Link
                href="/login"
                className="px-3 py-1.5 text-slate-700 hover:text-emerald-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.nav.login}</span>
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-100" />
                <span>{t.nav.register}</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
