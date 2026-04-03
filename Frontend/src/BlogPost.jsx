import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const blogData = {
  "evolution-of-neural-networks": {
    title: "The Silent Evolution of Neural Networks",
    date: "April 3, 2026",
    content: "Neural networks have undergone a massive shift. In the early 2020s, scaling laws defined the trajectory of progress. More parameters meant more capability. Today, however, we are witnessing a minimalist renaissance. Models are being pruned, distilled, and quantized down to fractions of their original size while retaining, and sometimes exceeding, their zero-shot capabilities. \n\nThis shift fundamentally alters access to AI. When a 1B parameter model can reason comparably to a 70B model from two years prior, artificial intelligence becomes localized. The pure white theme of this very website reflects this change: moving away from noise and bloat, towards pure, high-contrast signal and unparalleled user focus.",
    image: "/images/blog1.png"
  },
  "synthetic-consciousness": {
    title: "Approaching Synthetic Consciousness",
    date: "March 28, 2026",
    content: "The debate around AGI and consciousness has shifted from 'if' to 'how we measure it'. As Language Models (LLMs) start to exhibit sophisticated continuous learning and self-correction, the line between pattern matching and independent thought blurs.\n\nWhen an AI can reflect upon its own generated tokens and self-correct prior to output, it demonstrates a mechanic remarkably similar to human internal monologue. Is it consciousness? Perhaps not in the biological sense. But functionally, as the gap between synthetic and organic reasoning closes, the distinction becomes purely philosophical.",
    image: "/images/blog2.png"
  }
};

export default function BlogPost() {
  const { id } = useParams();
  const post = blogData[id];

  if (!post) return <div className="pt-20 text-center font-bold text-xl text-zinc-500">Post not found.</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto pb-24 pt-12 px-6 md:px-0"
    >
      <Link to="/blog" className="inline-flex items-center gap-2 text-zinc-400 hover:text-black transition-colors mb-12 text-sm uppercase tracking-wide font-bold">
        <ArrowLeft size={18} /> Back to Journal
      </Link>

      <header className="mb-14">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <p className="font-bold text-zinc-500 uppercase tracking-widest text-sm">{post.date}</p>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-8 leading-tight text-black">{post.title}</h1>
        <div className="aspect-[21/9] w-full bg-zinc-100 border border-zinc-200 overflow-hidden mb-12 rounded-[32px] shadow-lg">
          <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
        </div>
      </header>

      <div className="prose prose-lg max-w-none prose-p:leading-relaxed prose-p:text-zinc-700 prose-p:font-medium font-sans">
        {post.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx} className="mb-8 text-[1.15rem] text-zinc-800">{paragraph}</p>
        ))}
      </div>
    </motion.div>
  );
}
