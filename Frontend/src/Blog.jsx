import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function Blog() {
  const posts = [
    {
      id: "evolution-of-neural-networks",
      title: "The Silent Evolution of Neural Networks",
      excerpt: "Exploring how modern architectures have transcended their original constraints, moving towards minimalist yet powerful zero-shot learning models.",
      date: "April 3, 2026",
      image: "/images/blog1.png"
    },
    {
      id: "synthetic-consciousness",
      title: "Approaching Synthetic Consciousness",
      excerpt: "Are LLMs exhibiting true intelligence or merely sophisticated pattern matching? A deep dive into the philosophy of thought vectors.",
      date: "March 28, 2026",
      image: "/images/blog2.png"
    }
  ];

  return (
    <div className="max-w-5xl mx-auto pb-24 pt-16 px-6 md:px-12">
      <header className="mb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-black">The Journal</h1>
        <p className="text-zinc-500 text-xl md:text-2xl tracking-tight font-medium max-w-2xl">
          Insights, essays, and observations on artificial intelligence in a modern world.
        </p>
      </header>

      <div className="grid gap-16">
        {posts.map((post, i) => (
          <motion.article 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.6 }}
            key={post.id} 
            className="group grid md:grid-cols-2 gap-10 md:gap-16 items-center"
          >
            <div className="overflow-hidden aspect-[4/3] relative rounded-[32px] bg-zinc-100 border border-zinc-200 shadow-sm group-hover:shadow-xl transition-shadow duration-500">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700 ease-out" 
              />
            </div>
            <div>
              <p className="text-xs tracking-widest text-zinc-400 uppercase mb-4 font-bold bg-zinc-100 w-fit px-3 py-1 rounded-full">{post.date}</p>
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-black leading-tight group-hover:text-emerald-700 transition-colors duration-300">{post.title}</h2>
              <p className="text-zinc-600 font-medium leading-relaxed mb-8 text-lg">{post.excerpt}</p>
              <Link to={`/blog/${post.id}`} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider group-hover:gap-4 transition-all pb-1 hover:text-black text-zinc-500 border-b-2 border-transparent hover:border-black">
                Read Article <ArrowRight size={18} />
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
