import Navbar from './components/Navbar/Navbar.jsx'

function Contact() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-indigo-500/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 md:px-10 py-16 mt-16">
        <header className="mb-12 border-b border-white/10 pb-8 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-3">Contact Us</h1>
          <span className="text-lg text-zinc-400">We'd love to hear from you. Drop us a line.</span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <section className="bg-[#161618] border border-white/[0.08] p-8 md:p-10 rounded-[32px] shadow-2xl relative overflow-hidden backdrop-blur-2xl flex flex-col justify-between">
            <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none transform-gpu"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-4 text-white">Get in touch</h2>
              <p className="text-zinc-400 leading-relaxed text-lg mb-8">
                Have questions, feature requests, or general feedback about the Aura AI interface? Reach out to our engineering team directly.
              </p>
            </div>
            
            <div className="flex flex-col gap-6 relative z-10">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Email Address</span>
                <a href="mailto:support@auraintelligence.ai" className="text-xl text-indigo-300 hover:text-indigo-200 transition-colors font-medium">support@auraintelligence.ai</a>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Developer</span>
                <span className="text-xl text-zinc-200 font-medium">Open Source AI Devs</span>
              </div>
            </div>
          </section>

          <section className="bg-[#161618] border border-white/[0.08] p-8 md:p-10 rounded-[32px] shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-purple-500/10 blur-[80px] rounded-full pointer-events-none transform-gpu"></div>
            
            <h2 className="text-2xl font-bold mb-6 text-white relative z-10">Send a message</h2>
            
            <form className="flex flex-col gap-4 relative z-10" onSubmit={(e) => e.preventDefault()}>
              <div>
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  className="w-full bg-[#1E1E20] border border-white/10 rounded-2xl px-5 py-3.5 text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg"
                  required 
                />
              </div>
              <div>
                <input 
                  type="email" 
                  placeholder="name@company.com" 
                  className="w-full bg-[#1E1E20] border border-white/10 rounded-2xl px-5 py-3.5 text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg"
                  required 
                />
              </div>
              <div>
                <textarea 
                  rows="4" 
                  placeholder="How can we help?" 
                  className="w-full bg-[#1E1E20] border border-white/10 rounded-2xl px-5 py-3.5 text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg resize-none"
                  required 
                />
              </div>
              <button 
                type="submit" 
                className="mt-2 w-full bg-white text-black font-semibold text-lg py-3.5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-xl shadow-white/10"
              >
                Send Message
              </button>
            </form>
          </section>
          
        </div>
      </main>
    </div>
  )
}

export default Contact
