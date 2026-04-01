import Navbar from './components/Navbar/Navbar.jsx'

function About() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-indigo-500/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 md:px-10 py-16 mt-16">
        <header className="mb-12 border-b border-white/10 pb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-3">About Aura</h1>
          <span className="text-lg text-zinc-400">Discover the sleek technology behind your intelligent partner.</span>
        </header>

        <div className="grid gap-8">
          <section className="bg-[#161618] border border-white/[0.08] p-8 md:p-10 rounded-[32px] shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none transform-gpu"></div>
            
            <h2 className="text-2xl font-bold mb-4 text-white relative z-10">What is this?</h2>
            <p className="text-zinc-300 leading-relaxed text-lg relative z-10">
              This is a high-performance, premium AI conversational interface. Designed from the ground up to render flawlessly at 60 FPS, it merges a meticulously crafted glass-morphic dark aesthetic with bleeding-edge functional chat features including stream analytics and file referencing.
            </p>
          </section>

          <section className="bg-[#161618] border border-white/[0.08] p-8 md:p-10 rounded-[32px] shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-purple-500/10 blur-[80px] rounded-full pointer-events-none transform-gpu"></div>
            
            <h2 className="text-2xl font-bold mb-5 text-white relative z-10">Tech Stack Architecture</h2>
            <ul className="space-y-4 text-zinc-300 text-[1.1rem] relative z-10">
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                <span><strong className="text-white font-semibold">Frontend Core</strong>: React + Vite for a blazing-fast SPA</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                <span><strong className="text-white font-semibold">Styling</strong>: Tailwind CSS for a highly optimized, fully hardware-accelerated UI</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-rose-400"></div>
                <span><strong className="text-white font-semibold">Motion</strong>: Framer Motion pushing silky smooth UX micro-interactions</span>
              </li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  )
}

export default About
