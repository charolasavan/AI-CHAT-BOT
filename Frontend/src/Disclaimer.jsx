import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  FileWarning,
  Lock,
  GraduationCap,
  FlaskConical,
} from "lucide-react";

export default function Disclaimer() {
  return (
    <div className="max-w-4xl mx-auto pb-24 pt-16 px-6 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Badge */}
        <div className="mb-6 flex items-center gap-3 text-amber-600 bg-amber-50 w-fit px-4 py-2 rounded-full border border-amber-200 font-medium text-sm">
          <ShieldAlert size={16} /> Important Notice
        </div>

        {/* Hero */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 text-black">
          Your privacy <br />
          <span className="text-zinc-400">matters.</span>
        </h1>

        <p className="text-xl md:text-2xl text-zinc-600 font-light max-w-2xl leading-relaxed mb-16 tracking-tight">
          Aura is a <strong className="font-semibold text-black">demo project</strong> built for learning AI concepts.
          Please <strong className="font-semibold text-red-600">do not upload</strong> any personal,
          sensitive, or confidential documents.
        </p>

        {/* Warning Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <WarningCard
            icon={<AlertTriangle size={24} className="text-amber-500" />}
            title="No Personal Data"
            desc="Never upload documents containing your Aadhaar, PAN, passport, bank details, passwords, or any personally identifiable information."
            delay={0.2}
          />
          <WarningCard
            icon={<FileWarning size={24} className="text-red-500" />}
            title="Not Production-Ready"
            desc="This app has no enterprise-grade encryption or compliance. Uploaded files are processed for demo purposes only and may not be securely stored."
            delay={0.4}
          />
          <WarningCard
            icon={<GraduationCap size={24} className="text-blue-500" />}
            title="Learning Purpose Only"
            desc="This project was built to explore AI, RAG, vector databases, and streaming — not to handle real-world sensitive data."
            delay={0.6}
          />
        </div>

        {/* Big CTA Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="p-10 md:p-12 border-2 border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white rounded-[32px] relative overflow-hidden group shadow-[0_8px_40px_rgb(0,0,0,0.04)] mb-16"
        >
          <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
            <ShieldAlert size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center">
                <Lock size={22} className="text-amber-600" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-black">
                What's safe to upload?
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              <SafeItem emoji="✅" text="Sample PDFs or articles from the web" />
              <SafeItem emoji="✅" text="Public research papers or notes" />
              <SafeItem emoji="✅" text="Dummy / placeholder documents" />
              <SafeItem emoji="✅" text="Open-source documentation" />
              <SafeItem emoji="❌" text="Resumes with real contact info" bad />
              <SafeItem emoji="❌" text="Bank statements or tax documents" bad />
              <SafeItem emoji="❌" text="Medical records or legal files" bad />
              <SafeItem emoji="❌" text="Photographs of IDs or credentials" bad />
            </div>
          </div>
        </motion.div>

        {/* Bottom Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="p-12 border border-zinc-200 bg-white rounded-[32px] relative overflow-hidden group shadow-[0_8px_40px_rgb(0,0,0,0.04)]"
        >
          <div className="absolute inset-0 bg-zinc-50 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <FlaskConical size={20} className="text-zinc-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                  Demo Project
                </span>
              </div>
              <h2 className="text-3xl font-bold mb-3 text-black">
                Ready to explore?
              </h2>
              <p className="text-zinc-600 max-w-md font-medium">
                Use sample or public documents to experience the full power of
                Aura's AI-powered chat and retrieval system.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-black text-white px-8 py-4 rounded-full font-semibold hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-black/20 flex-shrink-0"
            >
              Start Chat <ArrowRight size={18} />
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function WarningCard({ icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="p-6 md:p-8 border border-zinc-100 hover:border-zinc-300 transition-colors bg-white rounded-[24px] shadow-sm hover:shadow-md"
    >
      <div className="w-14 h-14 rounded-2xl border border-zinc-200 flex items-center justify-center mb-6 bg-zinc-50 shadow-inner">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-black">{title}</h3>
      <p className="text-zinc-500 text-sm leading-relaxed font-medium">
        {desc}
      </p>
    </motion.div>
  );
}

function SafeItem({ emoji, text, bad }) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
        bad
          ? "bg-red-50 text-red-700 border border-red-100"
          : "bg-emerald-50 text-emerald-700 border border-emerald-100"
      }`}
    >
      <span className="text-lg flex-shrink-0">{emoji}</span>
      <span>{text}</span>
    </div>
  );
}
