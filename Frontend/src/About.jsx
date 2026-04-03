import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Terminal, Zap, Shield, Sparkles } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto pb-24 pt-16 px-6 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="mb-6 flex items-center gap-3 text-emerald-600 bg-emerald-50 w-fit px-4 py-2 rounded-full border border-emerald-100 font-medium text-sm">
          <Sparkles size={16} /> Welcome to the new era
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 text-black">
          Intelligence, <br />
          <span className="text-zinc-400">distilled.</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-zinc-600 font-light max-w-2xl leading-relaxed mb-16 tracking-tight">
          Aura is not just another chatbot. It is a brilliant, minimalist interface designed to reduce friction between human intent and synthetic intelligence. Pure signal, zero noise.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-24">
          <FeatureCard 
            icon={<Terminal size={24} className="text-black" />}
            title="Raw Power"
            desc="Built on next-generation neural architecture that guarantees instant reasoning and context retention."
            delay={0.2}
          />
          <FeatureCard 
            icon={<Zap size={24} className="text-black" />}
            title="Zero Latency"
            desc="Hardware-accelerated edge inference provides responses as fluidly as your own thoughts."
            delay={0.4}
          />
          <FeatureCard 
            icon={<Shield size={24} className="text-black" />}
            title="Secure by Design"
            desc="End-to-end memory isolation. Your context and vectors remain exclusively yours."
            delay={0.6}
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="p-12 border border-zinc-200 bg-white rounded-[32px] relative overflow-hidden group shadow-[0_8px_40px_rgb(0,0,0,0.04)]"
        >
          <div className="absolute inset-0 bg-zinc-50 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-4 text-black">Start the dialogue.</h2>
            <p className="text-zinc-600 mb-8 max-w-md font-medium">
              Experience the unfiltered capability of Aura today. No complex setup, no visual clutter.
            </p>
            <Link to="/" className="inline-flex items-center gap-2 bg-black text-white px-8 py-4 rounded-full font-semibold hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-black/20">
              Initialize <ArrowRight size={18} />
            </Link>
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, delay }) {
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
      <p className="text-zinc-500 text-sm leading-relaxed font-medium">{desc}</p>
    </motion.div>
  );
}
