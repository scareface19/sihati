'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { AuthGuard } from '@/lib/auth';
import api from '@/lib/api';
import {
  FileText,
  MapPin,
  Clock,
  Lock,
  Calculator,
  Stethoscope,
  Calendar,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export default function AdvancedDashboardPage() {
  return (
    <AuthGuard allowedRoles={['DOCTOR', 'ADMIN']}>
      <DashboardContent />
    </AuthGuard>
  );
}

function DashboardContent() {
  const { t, dir, language } = useLanguage();
  const [patientIdInput, setPatientIdInput] = useState('1');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  // Calculateur clinique rapide
  const [calcWeight, setCalcWeight] = useState('72');
  const [calcHeight, setCalcHeight] = useState('175');
  const [calcAge, setCalcAge] = useState('28');

  const fetchAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const res = await api.get('/appointments/my-as-doctor');
      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAppointments([]);
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusChange = async (apptId: number, status: string) => {
    try {
      await api.put(`/appointments/${apptId}/status`, { status });
      setAppointments((prev) => prev.map((a) => (a.id === apptId ? { ...a, status } : a)));
    } catch {
      // ignore
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    if (statusFilter === 'ACTIVE') {
      return appt.status === 'PENDING' || appt.status === 'CONFIRMED' || appt.status === 'IN_PROGRESS';
    }
    if (statusFilter === 'COMPLETED') {
      return appt.status === 'COMPLETED';
    }
    return true;
  });

  const activeCount = appointments.filter(
    (a) => a.status === 'PENDING' || a.status === 'CONFIRMED' || a.status === 'IN_PROGRESS'
  ).length;

  // Calcul de l'IMC
  const heightM = parseFloat(calcHeight) / 100;
  const imc = (parseFloat(calcWeight) / (heightM * heightM)).toFixed(1);

  return (
    <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" dir={dir}>
      {/* Top Banner Doctor Station */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center pb-6 border-b border-slate-200 gap-4 bg-white p-6 rounded-3xl shadow-sm border">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t.dashboard.badge}</span>
            </span>
            <span className="text-xs text-slate-500 font-medium">{t.dashboard.order}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {t.dashboard.title}
          </h1>
          <p className="text-xs text-slate-600 mt-1 font-normal">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/prescriptions/new"
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-sm transition"
          >
            <FileText className="w-4 h-4" />
            <span>{t.dashboard.btnPrescription}</span>
          </Link>
          <Link
            href="/pharmacies"
            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold rounded-2xl text-xs transition flex items-center gap-2"
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>{t.dashboard.btnPharmacies}</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.dashboard.statPatientsToday}</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-4xl font-extrabold text-slate-900">{appointments.length}</span>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {activeCount} {t.dashboard.statWaiting}
            </span>
          </div>
          <p className="text-[12px] text-slate-500 mt-2">{t.dashboard.statAvgWait}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.dashboard.statPrescriptions}</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-4xl font-extrabold text-emerald-700">48</span>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
              {t.dashboard.statQrValid}
            </span>
          </div>
          <p className="text-[12px] text-slate-500 mt-2">{t.dashboard.statPrescDesc}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.dashboard.statAlerts}</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-4xl font-extrabold text-amber-600">7</span>
            <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200">
              Sécurité Thérapeutique
            </span>
          </div>
          <p className="text-[12px] text-slate-500 mt-2">{t.dashboard.statAlertsDesc}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.dashboard.statSos}</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-4xl font-extrabold text-red-600">14</span>
            <span className="text-xs font-bold text-red-800 bg-red-100 px-2.5 py-0.5 rounded-full border border-red-200">
              Protection Civile
            </span>
          </div>
          <p className="text-[12px] text-slate-500 mt-2">{t.dashboard.statSosDesc}</p>
        </div>
      </div>

      {/* Main Grid : Waiting Room Triage Queue + Patient Lookup + Clinical Calculator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left : Patients Scheduled by Appointments (XL: 8) */}
        <div className="xl:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <span>
                  {language === 'ar'
                    ? 'قائمة المرضى حسب المواعيد'
                    : language === 'en'
                    ? 'Scheduled Patients by Appointments'
                    : 'Patients planifiés selon les rendez-vous'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ar'
                  ? 'مرتبطة مباشرة بجدول المواعيد الطبية'
                  : 'Synchronisé en direct avec votre agenda de rendez-vous'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setStatusFilter(f)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      statusFilter === f ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {f === 'ALL'
                      ? (language === 'ar' ? 'الكل' : 'Tous')
                      : f === 'ACTIVE'
                      ? (language === 'ar' ? 'قيد الانتظار' : 'À voir')
                      : (language === 'ar' ? 'مكتملة' : 'Terminés')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={fetchAppointments}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                title={language === 'ar' ? 'تحديث' : 'Actualiser'}
              >
                <RefreshCw className={`w-4 h-4 ${loadingAppointments ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loadingAppointments ? (
            <div className="py-12 flex items-center justify-center text-slate-400 gap-2 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
              <span>{language === 'ar' ? 'جاري تحميل المواعيد...' : 'Chargement des rendez-vous...'}</span>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">
                {language === 'ar' ? 'لا توجد مواعيد مسجلة حالياً' : 'Aucun rendez-vous dans cette catégorie'}
              </p>
              <Link
                href="/appointments"
                className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إدارة المواعيد' : 'Voir le planning complet'}</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appt) => {
                const patUser = appt.patient?.user;
                const fullName = patUser
                  ? `${patUser.firstName || ''} ${patUser.lastName || ''}`.trim()
                  : `Patient #${appt.patientId}`;
                const bloodGroup = appt.patient?.bloodGroup || 'O+';
                const apptDate = appt.appointmentDate
                  ? new Date(appt.appointmentDate).toLocaleString(language === 'ar' ? 'ar-DZ' : 'fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '--:--';
                const isDone = appt.status === 'COMPLETED';

                return (
                  <div
                    key={appt.id}
                    className="p-5 bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-100/60 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-800 font-extrabold text-sm flex items-center justify-center shrink-0">
                        {bloodGroup}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{fullName}</h4>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              isDone
                                ? 'bg-slate-100 text-slate-600 border-slate-300'
                                : appt.status === 'IN_PROGRESS'
                                ? 'bg-blue-100 text-blue-800 border-blue-300'
                                : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {appt.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="font-semibold text-slate-800">{apptDate}</span>
                          <span>•</span>
                          <span>{appt.reason || appt.notes || (language === 'ar' ? 'استشارة طبية' : 'Consultation médicale')}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      <Link
                        href={`/patients/${appt.patientId}`}
                        className="flex-1 md:flex-initial text-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        {t.dashboard.openRecord}
                      </Link>
                      <Link
                        href={`/prescriptions/new?patientId=${appt.patientId}`}
                        className="flex-1 md:flex-initial text-center px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition"
                      >
                        {t.dashboard.writeRx}
                      </Link>
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                          className="px-3 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          title={language === 'ar' ? 'إنهاء الموعد' : 'Marquer terminé'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right : Patient Instant Unlock & Clinical Calculator (XL: 4) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Patient Quick Unlock with Consent */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2 text-emerald-600">
              <Lock className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base">{t.dashboard.unlockTitle}</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {t.dashboard.unlockDesc}
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-700 font-semibold mb-1 block">
                  {t.dashboard.inputPlaceholder}
                </label>
                <input
                  type="text"
                  value={patientIdInput}
                  onChange={(e) => setPatientIdInput(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              <Link
                href={`/patients/${patientIdInput || 1}`}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs block text-center shadow-sm transition"
              >
                {t.dashboard.btnUnlock}
              </Link>
            </div>
          </div>

          {/* Quick Clinical Calculator (Outil Pratique Médecin) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-cyan-700">
              <Calculator className="w-5 h-5 text-cyan-700" />
              <h3 className="font-bold text-slate-900 text-sm">{t.dashboard.calcTitle}</h3>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-3">
              <div>
                <label className="text-[10px] text-slate-600 block mb-0.5">{t.dashboard.weight}</label>
                <input
                  type="text"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-center text-slate-900 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-600 block mb-0.5">{t.dashboard.height}</label>
                <input
                  type="text"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-center text-slate-900 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-600 block mb-0.5">{t.dashboard.age}</label>
                <input
                  type="text"
                  value={calcAge}
                  onChange={(e) => setCalcAge(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-center text-slate-900 focus:bg-white"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
              <div>
                <span className="text-slate-600">{t.dashboard.imc}</span>
                <p className="font-extrabold text-slate-900 text-base mt-0.5">{imc} kg/m²</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-1 rounded">
                {t.dashboard.imcNormal}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
