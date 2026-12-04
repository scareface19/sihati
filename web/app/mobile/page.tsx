'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Download, Smartphone, ExternalLink } from 'lucide-react';

export default function MobilePatientCompanionPage() {
  return (
    <div
      dir="rtl"
      style={{ fontFamily: "'Cairo', 'Noto Sans Arabic', sans-serif" }}
      className="min-h-[100dvh] bg-slate-100 flex flex-col items-center justify-start sm:justify-center p-2 sm:p-4 md:p-6 font-sans"
    >
      {/* Top Bar (Desktop / Tablet) */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-[430px] mb-2.5 text-xs text-slate-500 font-medium">
        <Link href="/login" className="flex items-center gap-1 hover:text-emerald-700 font-bold">
          <ChevronLeft className="w-4 h-4" />
          <span>البوابة المهنية (الأطباء والصيادلة)</span>
        </Link>
        <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px]">
          التطبيق الحقيقي المباشر
        </span>
      </div>

      {/* Real Android APK Download Banner */}
      <div className="w-full max-w-[430px] mb-2.5">
        <div className="bg-gradient-to-r from-[#064E3B] to-[#059669] text-white rounded-2xl p-3 sm:p-3.5 shadow-lg border border-emerald-600 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black truncate">REAYATI Mobile • تطبيق رعايتي</p>
              <p className="text-[10px] text-emerald-200 truncate">Android APK حقيقي • v1.0.0</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="/downloads/reayati-patient.apk"
              download="reayati-patient.apk"
              className="px-3 py-2 bg-white hover:bg-emerald-50 text-emerald-900 font-black text-xs rounded-xl flex items-center gap-1.5 shadow transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل APK</span>
            </a>
            <a
              href="/mobile-app/index.html?v=2"
              target="_blank"
              rel="noopener noreferrer"
              title="فتح بملء الشاشة"
              className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Live Smartphone Frame Running the Exact Real Expo Mobile App */}
      <div className="w-full max-w-[430px] h-[calc(100dvh-110px)] min-h-[540px] sm:h-[min(820px,calc(100dvh-150px))] bg-[#F8FAFC] rounded-3xl sm:rounded-[40px] shadow-2xl border-4 sm:border-[8px] border-slate-800 flex flex-col overflow-hidden relative">
        {/* Smartphone top camera notch simulation */}
        <div className="hidden sm:flex justify-center pt-2 pb-1 z-30 shrink-0 bg-[#064E3B]">
          <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-end px-2">
            <div className="w-2 h-2 rounded-full bg-slate-700"></div>
          </div>
        </div>

        <iframe
          src="/mobile-app/index.html?v=2"
          title="REAYATI Mobile App"
          className="w-full flex-1 border-0 bg-[#F8FAFC]"
          allow="geolocation; camera; microphone"
        />
      </div>

      <div className="mt-3 mb-4 text-center text-xs text-slate-500 font-semibold">
        REAYATI Mobile • رعايتي — النسخة الحية المطابقة لتطبيق APK
      </div>
    </div>
  );
}
