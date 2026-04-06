import { Link, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Bot, MessageSquare, Compass, BookOpen, ShieldAlert } from "lucide-react";

export default function Layout() {
  const location = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-[#F9FAFB] text-zinc-900 font-sans selection:bg-zinc-200 selection:text-black relative">
      
      {/* Top Navbar */}
      <motion.nav 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="sticky top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-zinc-200 shadow-sm"
      >
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-all duration-300">
              <Bot className="text-white" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-black">Aura</span>
            <div className="hidden md:flex ml-2 px-2 py-1 bg-zinc-100 rounded-lg border border-zinc-200 items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Online</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-1 md:gap-2">
            <NavLink to="/" icon={<MessageSquare size={18} />} label="Chat" current={location.pathname === "/"} />
            <NavLink to="/blog" icon={<BookOpen size={18} />} label="Journal" current={location.pathname.startsWith("/blog")} />
            <NavLink to="/about" icon={<Compass size={18} />} label="About" current={location.pathname === "/about"} />
            <NavLink to="/disclaimer" icon={<ShieldAlert size={18} />} label="Disclaimer" current={location.pathname === "/disclaimer"} />
          </div>
        </div>
      </motion.nav>

      {/* Main Content wrapper */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto relative flex flex-col items-center">
        <motion.div
           key={location.pathname}
           initial={{ opacity: 0, y: 15 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.4, ease: "easeOut" }}
           className="w-full flex-1 flex flex-col"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}

function NavLink({ to, label, current, icon }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all duration-300 ${
        current 
          ? "bg-black text-white shadow-md shadow-black/10 scale-[1.02]" 
          : "text-zinc-500 hover:bg-zinc-100 hover:text-black"
      }`}
    >
      <span className={`${current ? "opacity-100" : "opacity-80"} hidden sm:block`}>{icon}</span>
      <span>{label}</span>
      {current && (
        <motion.div
          layoutId="nav-pill"
          className="absolute inset-0 border-2 border-black rounded-full pointer-events-none"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </Link>
  );
}
