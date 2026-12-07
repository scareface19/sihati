'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import {
  RefreshCw,
  Printer,
  Link2,
  Check,
  AlertTriangle,
  Radio,
  Heart,
  OctagonAlert,
  QrCode,
  Lightbulb,
  User,
  ShieldAlert,
} from 'lucide-react';

export default function DigitalEmergencyCardPage() {
  const { dir } = useLanguage();
  const [isFlipped, setIsFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const patient = {
    fullNameAr: 'محمد أمين بن علي',
    fullNameFr: 'BENALI Mohamed Amine',
    dateOfBirth: '14 Mai 1996 (14/05/1996)',
    gender: 'ذكر / Masculin',
    bloodGroup: 'O+',
    rhesus: 'Positif (+)',
    wilaya: 'Sétif (سطيف)',
    commune: 'Sétif Centre (حي 1014 مسكن)',
    nationalId: 'DZ-SETIF-1996-784512',
    cardNumber: '9845 2026 7845 1209',
    expiryDate: '12/2030',
    qrToken: 'sihati-sos-token-2024-784512',
    allergies: [
      { name: 'Pénicilline (بنسلين)', severity: 'شديدة جداً / SÉVÈRE' },
      { name: 'Arachides (مكسرات)', severity: 'شديدة / SÉVÈRE' },
    ],
    chronicDiseases: [
      'ارتفاع ضغط الدم الشرياني (Hypertension Artérielle)',
      'لا يوجد سكري (Non Diabétique)',
    ],
    activeMedications: [
      'SARTEG 80mg (Valsartan) - 1 comp/jour le matin',
      'Vitamine D 1000 UI - 1 gélule/jour',
    ],
    emergencyContacts: [
      { name: 'فاطمة بن علي (Mère / الأم)', phone: '06 12 34 56 78' },
      { name: 'أحمد بن علي (Frère / الأخ)', phone: '06 98 76 54 32' },
    ],
    doctor: 'Dr. محمد علي (Médecin Traitant - Sétif)',
    doctorPhone: '0661 23 45 67',
  };

  const handlePrint = () => {
    window.print();
  };

  const copySosLink = () => {
    const url = `${window.location.origin}/emergency/${patient.qrToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8" dir={dir}>
      {/* Header Info */}
      <div className="text-center max-w-2xl mx-auto no-print">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-100 text-red-800 text-xs font-bold mb-3 border border-red-200">
          <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
          <span>البطاقة الصحية الرقمية للطوارئ • Loi 18-07</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          بطاقة الطوارئ الصحية (PROGRES Health Card)
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          بطاقة طوارئ رقمية بتصميم يحاكي بطاقة الطالب في بروغرس، تحتوي على كافة المعطيات الحيوية المنقذة للحياة وتسهل التدخل السريع لفرق الحماية المدنية (14) والمسعفين.
        </p>

        {/* Action Controls */}
        <div className="flex flex-wrap justify-center items-center gap-3 mt-6">
          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isFlipped ? 'عرض وجه البطاقة (Recto)' : 'قلب البطاقة للخلف (Verso)'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة البطاقة بحجم المحفظة</span>
          </button>

          <button
            onClick={copySosLink}
            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Link2 className="w-4 h-4 text-slate-600" />}
            <span>{copied ? 'تم نسخ رابط SOS' : 'نسخ رابط بطاقة الطوارئ'}</span>
          </button>
        </div>
      </div>

      {/* 3D Smart Card Container (Progres Portrait Style) */}
      <div className="flex justify-center items-center py-4">
        <div
          className="relative w-full max-w-[380px] h-[600px] cursor-pointer transition-transform duration-700 select-none"
          style={{ perspective: '1200px' }}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div
            className={`w-full h-full relative transition-all duration-700 shadow-2xl rounded-3xl`}
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* ========================================================= */}
            {/* FACE 1 : RECTO (PROGRES STUDENT CARD STYLE)               */}
            {/* ========================================================= */}
            <div
              className="absolute inset-0 w-full h-full rounded-3xl overflow-hidden flex flex-col justify-between border-2 border-slate-300 shadow-2xl bg-white text-slate-900"
              style={{ backfaceVisibility: 'hidden' }}
            >
              {/* Progres Top Official Header */}
              <div className="bg-[#0F4C81] text-white px-5 pt-4 pb-3 text-center border-b-4 border-emerald-500">
                <p className="text-[11px] font-bold text-slate-200">
                  الجمهورية الجزائرية الديمقراطية الشعبية
                </p>
                <p className="text-xs font-extrabold text-white mt-0.5">
                  وزارة الصحة • المنصة الوطنية رعايتي (SIHATI)
                </p>
                <div className="mt-2 inline-block bg-red-600 text-white px-4 py-1 rounded-full text-xs font-black tracking-wide shadow">
                  بطاقة الطوارئ الصحية • CARTE D&apos;URGENCE
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 px-5 py-4 flex flex-col justify-between">
                {/* Photo + Blood Group */}
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-24 h-28 rounded-2xl bg-slate-100 border-2 border-[#0F4C81] overflow-hidden flex items-center justify-center shadow">
                      <User className="w-12 h-12 text-slate-400" />
                    </div>
                    <div className="absolute -bottom-2 -right-3 bg-red-600 text-white px-2.5 py-0.5 rounded-xl border-2 border-white font-black text-sm flex items-center gap-1 shadow">
                      <Heart className="w-3.5 h-3.5 fill-white" />
                      <span>{patient.bloodGroup}</span>
                    </div>
                  </div>

                  <h2 className="text-xl font-black text-slate-900 mt-4">{patient.fullNameAr}</h2>
                  <p className="text-xs font-bold text-slate-500">{patient.fullNameFr}</p>
                </div>

                {/* Progres Info Table */}
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">تاريخ الميلاد:</span>
                    <span className="font-extrabold text-slate-900">{patient.dateOfBirth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">الولاية / البلدية:</span>
                    <span className="font-extrabold text-slate-900">{patient.wilaya}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">الحساسية الحرجة:</span>
                    <span className="font-extrabold text-red-700">بنسلين (Pénicilline)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">رقم البطاقة (NIN):</span>
                    <span className="font-mono font-extrabold text-[#0F4C81]">{patient.cardNumber}</span>
                  </div>
                </div>

                {/* Footer QR + 14 */}
                <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-12 rounded-xl border-2 border-[#0F4C81] flex items-center justify-center bg-white">
                      <QrCode className="w-9 h-9 text-slate-900" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-[#0F4C81]">امسح الرمز للطوارئ</p>
                      <p className="text-[10px] text-slate-400">اضغط لقلب البطاقة ↻</p>
                    </div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl px-3 py-1.5 text-center">
                    <span className="block text-[9px] font-bold text-red-600">الحماية المدنية</span>
                    <span className="text-lg font-black text-red-700 leading-none">14</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ========================================================= */}
            {/* FACE 2 : VERSO (FACE ARRIÈRE DE LA CARTE RÉELLE)          */}
            {/* ========================================================= */}
            <div
              className="absolute inset-0 w-full h-full rounded-3xl overflow-hidden p-5 sm:p-6 flex flex-col justify-between border-2 border-slate-300 shadow-2xl text-slate-900"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
              }}
            >
              {/* Bande Magnétique Noire Réaliste */}
              <div className="-mx-6 -mt-6 h-11 bg-slate-900 flex items-center justify-between px-6 text-[8px] text-slate-400 font-mono tracking-widest select-none">
                <span>SIHATI HEALTH TRACK DATA // ENCRYPTED 256-BIT</span>
                <span>SECURITY CHIP 8.0</span>
              </div>

              {/* Contacts d'Urgence et Protection Civile 14 */}
              <div className="grid grid-cols-12 gap-3 my-2 items-center text-xs">
                {/* Colonne Gauche : Données Médicales & Contacts */}
                <div className="col-span-8 space-y-2">
                  {/* Protection Civile Sétif 14 */}
                  <div className="p-2 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-red-900 block flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-red-600" />
                        <span>الإسعاف والحماية المدنية (Protection Civile) :</span>
                      </span>
                      <span className="text-[11px] text-red-700">اتصال فوري ومجاني من أي هاتف</span>
                    </div>
                    <span className="text-xl font-black text-red-700 bg-white px-2 py-0.5 rounded-lg border border-red-300">
                      14
                    </span>
                  </div>

                  {/* Contacts Famille */}
                  <div className="p-2 bg-slate-100 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-600 block">أقارب المريض للحالات الحرجة (Famille) :</span>
                    {patient.emergencyContacts.map((c, i) => (
                      <div key={i} className="flex justify-between items-center text-[11px]">
                        <strong className="text-slate-800">{c.name}</strong>
                        <span className="font-mono text-emerald-800 font-bold">{c.phone}</span>
                      </div>
                    ))}
                  </div>

                  {/* Médecin Traitant */}
                  <div className="text-[10px] text-slate-600 flex justify-between">
                    <span>الطبيب المعالج : {patient.doctor}</span>
                    <span className="font-mono font-bold text-slate-800">{patient.doctorPhone}</span>
                  </div>
                </div>

                {/* Colonne Droite : Vrai QR Code pour Secouriste */}
                <div className="col-span-4 flex flex-col items-center justify-center p-2 bg-white rounded-2xl border border-slate-300 shadow-sm">
                  <div className="w-20 h-20 bg-slate-900 text-white rounded-xl flex flex-col items-center justify-center text-center p-1">
                    <QrCode className="w-8 h-8 text-white" />
                    <span className="text-[7px] font-mono tracking-tighter uppercase mt-0.5">SCAN ME</span>
                  </div>
                  <span className="text-[8px] font-bold text-slate-600 text-center mt-1">
                    مسح لفرق الإسعاف (14)
                  </span>
                  <span className="text-[7px] text-emerald-700 font-mono">Dossier Validé</span>
                </div>
              </div>

              {/* Ligne Inférieure : Zone de Lecture Optique MRZ */}
              <div className="bg-slate-200/80 rounded-xl p-2 font-mono text-[9px] sm:text-[10px] tracking-wider text-slate-700 leading-tight select-all border border-slate-300">
                <p>IDDZA78451209&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;9605148M3012314DZA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;8</p>
                <p>BENALI&lt;&lt;MOHAMED&lt;AMINE&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Explication & Instructions Pédagogiques */}
      <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 no-print">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <Lightbulb className="w-6 h-6 text-amber-500 shrink-0" />
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              كيف تنقذ هذه البطاقة الرقمية حياة المريض في الحالات الحرجة ؟
            </h3>
            <p className="text-xs text-slate-500">مزايا البطاقة الذكية المطورة وفق مستند المشروع</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
            <h4 className="font-bold text-emerald-900">1. الوصول الفوري دون فتح قفل الهاتف</h4>
            <p className="text-emerald-800 leading-relaxed">
              يمكن حفظ البطاقة كصورة لشاشة القفل أو مسح رمز QR مباشرة من طرف أعوان الحماية المدنية (14) دون الحاجة لكلمة سر.
            </p>
          </div>

          <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-1">
            <h4 className="font-bold text-red-900">2. تجنب الأخطاء الدوائية القاتلة</h4>
            <p className="text-red-800 leading-relaxed">
              إبراز فصيلة الدم والحساسية الشديدة من البنسلين يمنع حقن المريض بأدوية قد تؤدي لصدمة حساسية خطيرة (Choc Anaphylactique).
            </p>
          </div>

          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 space-y-1">
            <h4 className="font-bold text-blue-900">3. الاتصال التلقائي بالعائلة</h4>
            <p className="text-blue-800 leading-relaxed">
              توفير أرقام الأقارب المباشرين (الأم والأخ) يتيح لفرق الإسعاف إخطار العائلة فور وقوع أي حادث مروري أو إغماء.
            </p>
          </div>

          <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-1">
            <h4 className="font-bold text-purple-900">4. شريحة رقمية مشفرة (Loi 18-07)</h4>
            <p className="text-purple-800 leading-relaxed">
              تشفير البيانات الطبية مع إتاحة المعطيات الاستعجالية فقط للمسعفين، حفاظاً على السرية التامة للمريض.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <Link
            href={`/emergency/${patient.qrToken}`}
            target="_blank"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-xs font-bold transition shadow-lg shadow-red-200"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>فتح شاشة الاستغاثة الحية للمسعفين (Vue SOS Secouriste 14)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
