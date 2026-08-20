import { useState } from "react";
import { useLanguage, type Lang } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";

interface EnrollmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: "EARLY_BIRD" | "STANDARD" | "TEAM";
}

const labels: Record<string, Record<Lang, string>> = {
  title: {
    ko: "수강 신청",
    en: "Enrollment",
    id: "Pendaftaran",
  },
  subtitle: {
    ko: "아래 정보를 입력하시면 담당자가 확인 후 연락드립니다.",
    en: "Fill in the form below and our team will contact you shortly.",
    id: "Isi formulir di bawah ini dan tim kami akan segera menghubungi Anda.",
  },
  name: { ko: "이름 *", en: "Full Name *", id: "Nama Lengkap *" },
  namePlaceholder: { ko: "홍길동", en: "John Doe", id: "Nama Anda" },
  email: { ko: "이메일 *", en: "Email *", id: "Email *" },
  emailPlaceholder: { ko: "email@example.com", en: "email@example.com", id: "email@contoh.com" },
  phone: { ko: "전화번호", en: "Phone", id: "Telepon" },
  phonePlaceholder: { ko: "010-1234-5678", en: "+1 234 567 8900", id: "+62 812 3456 7890" },
  organization: { ko: "소속 / 회사", en: "Organization", id: "Organisasi" },
  orgPlaceholder: { ko: "회사명 또는 소속", en: "Company or Organization", id: "Perusahaan atau Organisasi" },
  role: { ko: "현재 역할", en: "Current Role", id: "Peran Saat Ini" },
  rolePlaceholder: { ko: "개발자, 기획자, 학생 등", en: "Developer, PM, Student, etc.", id: "Developer, PM, Mahasiswa, dll." },
  message: { ko: "추가 메시지", en: "Additional Message", id: "Pesan Tambahan" },
  messagePlaceholder: {
    ko: "궁금한 점이나 요청사항을 적어주세요",
    en: "Any questions or special requests",
    id: "Pertanyaan atau permintaan khusus",
  },
  plan: { ko: "선택 플랜", en: "Selected Plan", id: "Paket Terpilih" },
  submit: { ko: "신청하기", en: "Submit", id: "Kirim" },
  submitting: { ko: "처리 중...", en: "Submitting...", id: "Mengirim..." },
  cancel: { ko: "취소", en: "Cancel", id: "Batal" },
  successTitle: { ko: "신청 완료!", en: "Enrolled!", id: "Terdaftar!" },
  successMsg: {
    ko: "수강 신청이 완료되었습니다. 담당자가 확인 후 이메일로 연락드리겠습니다.",
    en: "Your enrollment has been submitted. Our team will contact you via email shortly.",
    id: "Pendaftaran Anda telah dikirim. Tim kami akan menghubungi Anda melalui email.",
  },
  close: { ko: "닫기", en: "Close", id: "Tutup" },
  errorTitle: { ko: "오류 발생", en: "Error", id: "Kesalahan" },
  errorMsg: {
    ko: "신청 처리 중 문제가 발생했습니다. 다시 시도해주세요.",
    en: "Something went wrong. Please try again.",
    id: "Terjadi kesalahan. Silakan coba lagi.",
  },
};

const planLabels: Record<string, Record<Lang, string>> = {
  EARLY_BIRD: { ko: "Early Bird — ₩490,000", en: "Early Bird — ₩490,000", id: "Early Bird — ₩490.000" },
  STANDARD: { ko: "Standard — ₩690,000", en: "Standard — ₩690,000", id: "Standard — ₩690.000" },
  TEAM: { ko: "Team (3인) — ₩1,470,000", en: "Team (3 pax) — ₩1,470,000", id: "Team (3 orang) — ₩1.470.000" },
};

export default function EnrollmentModal({ isOpen, onClose, selectedPlan }: EnrollmentModalProps) {
  const { lang } = useLanguage();
  const l = (key: string) => labels[key]?.[lang] || labels[key]?.["ko"] || key;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    role: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const submitMutation = trpc.enrollment.submit.useMutation({
    onSuccess: () => setStatus("success"),
    onError: () => setStatus("error"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;

    setStatus("submitting");
    submitMutation.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      organization: form.organization.trim() || undefined,
      plan: selectedPlan,
      role: form.role.trim() || undefined,
      message: form.message.trim() || undefined,
      lang,
    });
  };

  const handleClose = () => {
    setStatus("idle");
    setForm({ name: "", email: "", phone: "", organization: "", role: "", message: "" });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F1D32] border border-cyan-500/20 shadow-2xl shadow-cyan-500/10">
        {/* Header */}
        <div className="sticky top-0 bg-[#0F1D32] border-b border-cyan-500/10 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl font-bold text-white font-['Sora']">{l("title")}</h2>
            <p className="text-sm text-gray-400 mt-1">{l("subtitle")}</p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Success State */}
        {status === "success" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-emerald-400 mb-2">{l("successTitle")}</h3>
            <p className="text-gray-300 mb-6">{l("successMsg")}</p>
            <button
              onClick={handleClose}
              className="px-6 py-2 bg-cyan-500 text-black font-semibold rounded-lg hover:bg-cyan-400 transition-colors"
            >
              {l("close")}
            </button>
          </div>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-red-400 mb-2">{l("errorTitle")}</h3>
            <p className="text-gray-300 mb-6">{l("errorMsg")}</p>
            <button
              onClick={() => setStatus("idle")}
              className="px-6 py-2 bg-cyan-500 text-black font-semibold rounded-lg hover:bg-cyan-400 transition-colors"
            >
              {l("cancel")}
            </button>
          </div>
        )}

        {/* Form */}
        {(status === "idle" || status === "submitting") && (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Selected Plan */}
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <span className="text-xs text-amber-400 font-medium">{l("plan")}</span>
              <p className="text-white font-semibold mt-1">
                {planLabels[selectedPlan]?.[lang] || selectedPlan}
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{l("name")}</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={l("namePlaceholder")}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{l("email")}</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={l("emailPlaceholder")}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
              />
            </div>

            {/* Phone + Organization row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">{l("phone")}</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={l("phonePlaceholder")}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">{l("organization")}</label>
                <input
                  type="text"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder={l("orgPlaceholder")}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{l("role")}</label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder={l("rolePlaceholder")}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{l("message")}</label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={l("messagePlaceholder")}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors font-medium"
              >
                {l("cancel")}
              </button>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-cyan-500 text-black font-bold hover:from-amber-400 hover:to-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "submitting" ? l("submitting") : l("submit")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
