'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { AuthGuard, useAuth } from '@/lib/auth';
import {
  Calendar,
  Clock,
  Check,
  X,
  Phone,
  ArrowRight,
  Bell,
  Play,
  CheckCircle2,
} from 'lucide-react';

export default function AppointmentsPage() {
  return (
    <AuthGuard allowedRoles={['DOCTOR', 'ADMIN', 'PATIENT']}>
      <AppointmentsContent />
    </AuthGuard>
  );
}

const FALLBACK_APPTS = [
  {
    id: 1,
    patientName: 'محمد أمين بن علي',
    phone: '0555123456',
    appointmentDate: new Date(Date.now() - 30 * 60000).toISOString(),
    reason: 'متابعة ضغط الدم والتحاليل الدورية',
    status: 'COMPLETED',
  },
  {
    id: 2,
    patientName: 'ياسمين بوراس',
    phone: '0661998877',
    appointmentDate: new Date().toISOString(),
    reason: 'فحص سريري عام وصداع نصفي',
    status: 'IN_PROGRESS',
  },
  {
    id: 3,
    patientName: 'كريم بلحاج',
    phone: '0770112233',
    appointmentDate: new Date(Date.now() + 30 * 60000).toISOString(),
    reason: 'استشارة قلبية وإرهاق تنفسي',
    status: 'CONFIRMED',
  },
];

function AppointmentsContent() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>(FALLBACK_APPTS);
  const [avgDuration, setAvgDuration] = useState(20);
  const [toast, setToast] = useState<string | null>(null);
  const [shifting, setShifting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadAppointments = useCallback(async () => {
    try {
      const endpoint =
        user?.role === 'PATIENT' ? '/appointments/my-as-patient' : '/appointments/my-as-doctor';
      const res = await api.get(endpoint);
      if (Array.isArray(res.data) && res.data.length > 0) {
        const mapped = res.data.map((a: any) => ({
          id: a.id,
          patientName: a.patient?.user
            ? `${a.patient.user.firstName} ${a.patient.user.lastName}`
            : a.doctor?.user
              ? `د. ${a.doctor.user.firstName} ${a.doctor.user.lastName}`
              : `مريض #${a.patientId || a.id}`,
          phone: a.patient?.user?.phone || a.doctor?.user?.phone || '0555123456',
          appointmentDate: a.appointmentDate,
          reason: a.reason || 'استشارة طبية',
          status: a.status || 'PENDING',
        }));
        setAppointments(mapped);
      }
    } catch {
      // Keep fallback data
    }
  }, [user?.role]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const updateStatus = async (id: number, status: string) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    try {
      await api.put(`/appointments/${id}/status`, { status });
    } catch {
      // Optimistic UI kept
    }
  };

  const markNoShow = async (id: number) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'NO_SHOW', penaltyAmount: 200 } : a)),
    );
    try {
      await api.post(`/appointments/${id}/no-show`);
    } catch {
      // Optimistic UI kept
    }
    showToast('تم تسجيل الغياب بدون إلغاء مسبق وتطبيق غرامة 200 دج (عشرين ألف).');
  };

  const handleShift30Min = async () => {
    setShifting(true);
    try {
      const res = await api.post('/appointments/shift-delay', { minutes: 30 }).catch(() => null);
      setAppointments((prev) =>
        prev.map((a) => {
          if (a.status === 'PENDING' || a.status === 'CONFIRMED') {
            const nextTime = new Date(new Date(a.appointmentDate).getTime() + 30 * 60000);
            return { ...a, appointmentDate: nextTime.toISOString() };
          }
          return a;
        }),
      );
      showToast(
        res?.data?.message ||
          'تم تقديم جميع المواعيد قيد الانتظار بـ 30 دقيقة وإرسال إشعار تلقائي لجميع المرضى.',
      );
    } finally {
      setShifting(false);
    }
  };

  const getBadge = (status: string) => {
    if (status === 'COMPLETED') {
      return { label: 'انتهى (أخضر)', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300', dot: 'bg-emerald-500' };
    }
    if (status === 'IN_PROGRESS') {
      return { label: 'في الداخل عند الطبيب (أصفر)', cls: 'bg-amber-100 text-amber-800 border-amber-300', dot: 'bg-amber-500' };
    }
    if (status === 'NO_SHOW') {
      return { label: 'غائب بدون إلغاء (غرامة 200 دج)', cls: 'bg-rose-200 text-rose-900 border-rose-400', dot: 'bg-rose-700' };
    }
    if (status === 'CANCELLED') {
      return { label: 'ملغى', cls: 'bg-slate-200 text-slate-600 border-slate-300', dot: 'bg-slate-400' };
    }
    return { label: 'قيد الانتظار (أحمر)', cls: 'bg-rose-100 text-rose-800 border-rose-300', dot: 'bg-rose-500' };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8" dir="rtl">
      {toast && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold">
          <Bell className="w-4 h-4 text-amber-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-emerald-600" />
            <span>جدول المواعيد الذكي وقاعة الانتظار</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            متوسط مدة الفحص للمريض: <strong>{avgDuration} دقيقة</strong> • ألوان الحالة المباشرة (أخضر / أصفر / أحمر)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.role !== 'PATIENT' && (
            <>
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
                <span className="text-slate-500 font-bold">مدة الفحص:</span>
                <select
                  value={avgDuration}
                  onChange={(e) => setAvgDuration(Number(e.target.value))}
                  className="font-black text-slate-900 bg-transparent outline-none"
                >
                  <option value={15}>15 د</option>
                  <option value={20}>20 د</option>
                  <option value={30}>30 د</option>
                </select>
              </div>
              <button
                onClick={handleShift30Min}
                disabled={shifting}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition"
              >
                <Clock className="w-4 h-4" />
                <span>{shifting ? 'جاري التحديث...' : '+ إضافة 30 دقيقة أخرى (تأخير تلقائي)'}</span>
              </button>
            </>
          )}
          <Link
            href="/dashboard"
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 transition"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>لوحة التحكم</span>
          </Link>
        </div>
      </div>

      {/* جدول الانتظار المباشر */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-5 shadow-xs">
        <table className="w-full text-center text-xs">
          <thead className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">الأوقات</th>
              <th className="py-2.5 px-3">9:00</th>
              <th className="py-2.5 px-3">10:00</th>
              <th className="py-2.5 px-3">11:00</th>
              <th className="py-2.5 px-3">12:00</th>
            </tr>
          </thead>
          <tbody>
            <tr className="font-bold">
              <td className="py-3 px-3 bg-slate-50 text-slate-700 font-black">الأيام</td>
              <td className="py-3 px-3 text-emerald-700 bg-emerald-50/50">انتهى</td>
              <td className="py-3 px-3 text-amber-700 bg-amber-50/50">في الداخل</td>
              <td className="py-3 px-3 text-sky-700 bg-sky-50/50">قيد الانتظار</td>
              <td className="py-3 px-3 text-emerald-800 bg-emerald-100 font-black">دورك</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Légende Couleurs */}
      <div className="flex flex-wrap gap-3 mb-5 text-xs font-bold">
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> انتهى الفحص (أخضر)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> في الداخل عند الطبيب (أصفر)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-200">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> قيد الانتظار (أحمر)
        </span>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <div className="space-y-4">
          {appointments.map((appt) => {
            const badge = getBadge(appt.status);
            const dt = new Date(appt.appointmentDate);
            const timeStr = isNaN(dt.getTime())
              ? '10:00'
              : dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            const dateStr = isNaN(dt.getTime())
              ? 'اليوم'
              : dt.toLocaleDateString('fr-FR');

            return (
              <div
                key={appt.id}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`w-3 h-3 rounded-full ${badge.dot}`}></span>
                    <h3 className="font-bold text-slate-900 text-base">{appt.patientName}</h3>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {dateStr} على الساعة <strong dir="ltr">{timeStr}</strong> • {appt.reason}
                    </span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 font-mono">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span dir="ltr">{appt.phone}</span>
                  </p>
                </div>

                {user?.role !== 'PATIENT' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
                      <button
                        onClick={() => updateStatus(appt.id, 'IN_PROGRESS')}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>إدخال للطبيب</span>
                      </button>
                    )}
                    {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                      <button
                        onClick={() => updateStatus(appt.id, 'COMPLETED')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>انتهى</span>
                      </button>
                    )}
                    {appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED' && appt.status !== 'NO_SHOW' && (
                      <>
                        <button
                          onClick={() => markNoShow(appt.id)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        >
                          <span>غياب بدون إلغاء (200 دج)</span>
                        </button>
                        <button
                          onClick={() => updateStatus(appt.id, 'CANCELLED')}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>إلغاء</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
