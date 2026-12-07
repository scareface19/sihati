'use client';

import React, { useState } from 'react';
import { AuthGuard } from '@/lib/auth';
import {
  Lock,
  Plus,
  MessageSquare,
  ThumbsUp,
  Users,
  X,
  Send,
} from 'lucide-react';

export default function PeerCommunityPage() {
  return (
    <AuthGuard allowedRoles={['DOCTOR', 'ADMIN']}>
      <PeerCommunityContent />
    </AuthGuard>
  );
}

function PeerCommunityContent() {
  const [cases, setCases] = useState([
    {
      id: 1,
      title: 'حالة سريرية: ارتفاع ضغط شرياني مقاوم لدى شاب 26 سنة بدون سوابق عائلية',
      specialty: 'أمراض القلب والشرايين',
      author: 'Dr. سارة أحمد (سطيف)',
      date: 'منذ 3 ساعات',
      description:
        'مريض ذكر، 26 سنة، غير مدخن، ضغط الدم 160/100 رغم حمية خالية من الملح واستعمال مثبطات الكالسيوم. وظائف الكلى طبيعية. نرجو إبداء الرأي حول الفحوصات الهرمونية التكميلية المقترحة.',
      responsesCount: 5,
      likes: 12,
    },
    {
      id: 2,
      title: 'استفسار دوائي: التداخل بين مشتقات مضادات التخثر الحديثة ومضادات الالتهاب',
      specialty: 'الطب العام والصيدلة السريرية',
      author: 'Dr. محمد علي (سطيف)',
      date: 'أمس',
      description:
        'بخصوص بروتوكول وصف Rivaroxaban مع مسكنات الآلام المفصلية، ما هي الجرعات الأكثر أماناً لتجنب النزيف المعدي ؟',
      responsesCount: 8,
      likes: 19,
    },
  ]);

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('أمراض القلب والشرايين');
  const [newDesc, setNewDesc] = useState('');
  const [replyingCaseId, setReplyingCaseId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [caseComments, setCaseComments] = useState<Record<number, { author: string; text: string }[]>>({});

  const handlePublishCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    setCases((prev) => [
      {
        id: Date.now(),
        title: newTitle.trim(),
        specialty: newSpecialty,
        author: 'د. طبيب معتمد (سطيف)',
        date: 'الآن',
        description: newDesc.trim(),
        responsesCount: 0,
        likes: 0,
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewDesc('');
    setShowPublishModal(false);
  };

  const handleLike = (id: number) => {
    setCases((prev) => prev.map((c) => (c.id === id ? { ...c, likes: c.likes + 1 } : c)));
  };

  const handleAddReply = (id: number) => {
    if (!replyText.trim()) return;
    setCaseComments((prev) => ({
      ...prev,
      [id]: [...(prev[id] || []), { author: 'د. طبيب مشارك', text: replyText.trim() }],
    }));
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, responsesCount: c.responsesCount + 1 } : c)),
    );
    setReplyText('');
    setReplyingCaseId(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>فضاء خاص بالأطباء المعتمدين فقط</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            <span>مجتمع الأطباء • تبادل الحالات السريرية</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            مناقشة الحالات المعقدة بعد حجب هوية المريض تماماً لضمان السرية الطبية
          </p>
        </div>

        <button
          onClick={() => setShowPublishModal(true)}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow shadow-emerald-200 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>نشر حالة سريرية (Anonymisée)</span>
        </button>
      </div>

      <div className="space-y-6">
        {cases.map((c) => (
          <div key={c.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {c.specialty}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{c.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  بواسطة {c.author} • {c.date}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 my-4">
              {c.description}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  <span>{c.responsesCount} إجابات ومناقشات</span>
                </span>
                <button
                  onClick={() => handleLike(c.id)}
                  className="flex items-center gap-1 hover:text-emerald-600 transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                  <span>{c.likes} إعجاب بالنقاش</span>
                </button>
              </div>
              <button
                onClick={() => setReplyingCaseId(replyingCaseId === c.id ? null : c.id)}
                className="text-emerald-600 font-bold hover:underline"
              >
                المشاركة برأي طبي...
              </button>
            </div>

            {caseComments[c.id]?.length ? (
              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                {caseComments[c.id].map((cm, idx) => (
                  <div key={idx} className="bg-emerald-50/70 rounded-xl px-3 py-2 text-xs">
                    <span className="font-bold text-emerald-800">{cm.author}: </span>
                    <span className="text-slate-700">{cm.text}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {replyingCaseId === c.id && (
              <div className="mt-3 flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="أضف رأيك الطبي أو البروتوكول المقترح..."
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleAddReply(c.id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal نشر حالة سريرية */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-black text-slate-900">نشر حالة سريرية مجهولة الهوية</h2>
              <button onClick={() => setShowPublishModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePublishCase} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">عنوان الحالة السريرية</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: حالة سريرية: اضطراب نبض القلب لدى مريض سكري"
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التخصص الطبي</label>
                <select
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                >
                  <option value="أمراض القلب والشرايين">أمراض القلب والشرايين</option>
                  <option value="الطب العام والصيدلة السريرية">الطب العام والصيدلة السريرية</option>
                  <option value="الطب الداخلي والغدد">الطب الداخلي والغدد</option>
                  <option value="طب الأطفال">طب الأطفال</option>
                  <option value="أمراض الصدر والتنفس">أمراض الصدر والتنفس</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الوصف السريري (بدون ذكر هوية المريض)</label>
                <textarea
                  required
                  rows={4}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="الأعراض، نتائج التحاليل، العلاج الحالي والسؤال المطروح للزملاء..."
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  نشر الحالة الآن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
