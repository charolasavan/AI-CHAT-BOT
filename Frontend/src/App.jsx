import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Paperclip, Sparkles, ArrowRight } from "lucide-react";

// Removed App.css and converted elements for maximum performance utilizing Tailwind CSS

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function App() {
  const [messages, setMessages] = useState([
    {
      id: "welcome-message",
      from: "bot",
      text: "👋 **Hello there.** I'm your AI intelligence partner. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let storedUserId = localStorage.getItem("user_id");
    if (!storedUserId) {
      storedUserId = crypto.randomUUID();
      localStorage.setItem("user_id", storedUserId);
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function streamBotReply(search, botMessageId) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/user/stream-chat?search=${encodeURIComponent(search)}`
      );

      if (!res.body) throw new Error("No stream found");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");

        for (let i = 0; i < parts.length - 1; i++) {
          const line = parts[i];
          if (line.startsWith("data:")) {
            let cleanText = line.replace("data:", "").trim();
            try {
              cleanText = JSON.parse(cleanText);
            } catch (e) {
              // Fallback to raw text
            }

            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === botMessageId
                  ? { ...msg, text: msg.text === "..." ? cleanText : msg.text + cleanText }
                  : msg
              )
            );
          }
        }
        buffer = parts[parts.length - 1];
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId ? { ...msg, text: "❌ Connection error." } : msg
        )
      );
    } finally {
      setLoadingId(null);
    }
  }

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() && !file) return;

    const currentInput = input;
    const currentFile = file;

    setInput("");
    setFile(null);

    const messageId = crypto.randomUUID();
    const botId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        from: "user",
        text: currentInput || `📎 ${currentFile?.name}`,
      },
      {
        id: botId,
        from: "bot",
        text: currentFile ? "Analyzing document..." : "...",
      },
    ]);

    setLoadingId(botId);

    try {
      const userId = localStorage.getItem("user_id");

      if (currentFile) {
        const formData = new FormData();
        formData.append("file", currentFile);

        const uploadRes = await fetch(
          `${API_BASE_URL}/user/upload-file?user_id=${userId}`,
          { method: "POST", body: formData }
        );

        const data = await uploadRes.json();

        setMessages((prev) =>
          prev.map((msg) => (msg.id === botId ? { ...msg, text: data.message } : msg))
        );

        setLoadingId(null);
        return;
      }

      if (currentInput.trim()) {
        await streamBotReply(currentInput, botId);
      } else {
        setLoadingId(null);
      }
    } catch {
      setLoadingId(null);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen w-screen bg-zinc-950 font-sans selection:bg-indigo-500/30">

      {/* High-performance background glow (Hardware Accelerated) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full mix-blend-screen opacity-50 transform-gpu"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[120px] rounded-full mix-blend-screen opacity-50 transform-gpu"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-4xl h-[100dvh] md:h-[92vh] flex flex-col bg-[#161618]/90 border-0 md:border md:border-white/[0.08] shadow-2xl md:rounded-[32px] overflow-hidden backdrop-blur-2xl"
      >
        {/* Header */}
        <header className="px-6 md:px-10 py-5 flex items-center justify-between z-20 bg-gradient-to-b from-[#161618] to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 via-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles size={18} className="text-white" />
            </div>
            <h1 className="text-[22px] font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Aura AI
            </h1>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-10 pb-8 flex flex-col gap-8 scroll-smooth z-10 custom-scroll">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.98, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-5 max-w-[88%] ${msg.from === "user" ? "self-end flex-row-reverse" : "self-start"
                  }`}
              >
                {msg.from === "bot" && (
                  <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-rose-500 via-purple-600 to-indigo-500 text-white shadow-md">
                    <Sparkles size={14} />
                  </div>
                )}

                <div
                  className={`text-[1.05rem] leading-relaxed relative prose ${msg.from === "user"
                    ? "bg-white/10 px-5 py-3.5 rounded-2xl rounded-tr-sm text-white border border-white/[0.05]"
                    : "py-1 text-zinc-200"
                    }`}
                >
                  <ReactMarkdown>{msg.text}</ReactMarkdown>

                  {loadingId === msg.id && (
                    <motion.span
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="inline-block w-2.5 h-4 ml-1.5 bg-indigo-400 align-middle rounded-sm"
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="px-4 md:px-10 pb-6 md:pb-8 pt-2 z-20 bg-gradient-to-t from-[#161618] via-[#161618] to-transparent">
          <form
            className="flex items-end gap-3 bg-[#1E1E20]/80 border border-white/[0.08] backdrop-blur-md rounded-3xl p-2 transition-all duration-300 focus-within:border-purple-500/50 focus-within:ring-4 focus-within:ring-purple-500/10 shadow-xl"
            onSubmit={handleSend}
          >
            <label className="w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full text-zinc-400 cursor-pointer hover:bg-white/5 hover:text-white transition-colors">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                hidden
              />
              <Paperclip size={20} />
            </label>

            <div className="flex-1 min-h-[44px] flex flex-col justify-center relative">
              <input
                type="text"
                className="w-full bg-transparent border-none outline-none text-white font-sans text-[1.05rem] py-2 placeholder-zinc-500"
                placeholder="Ask Aura anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {file && (
                <div className="absolute bottom-full left-0 mb-3 text-xs bg-white/10 px-3 py-1.5 rounded-lg text-purple-300 backdrop-blur-sm border border-white/5 whitespace-nowrap overflow-hidden text-ellipsis max-w-full">
                  {file.name}
                </div>
              )}
            </div>

            <button
              className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-300 ${input.trim() || file
                ? "bg-white text-black hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-white/20"
                : "bg-white/5 text-zinc-500 cursor-not-allowed"
                }`}
              type="submit"
              disabled={!input.trim() && !file}
            >
              <ArrowRight size={20} />
            </button>
          </form>
          <p className="text-center text-xs text-zinc-500 mt-4 font-medium">
            Aura AI can make mistakes. Consider verifying important information.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default App;
