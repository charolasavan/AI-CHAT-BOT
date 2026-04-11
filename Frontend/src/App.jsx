import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Paperclip, Bot, User, Sparkles } from "lucide-react";
import apiClient from "./api/apiClient";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved chat logs", e);
      }
    }
    return [
      {
        id: "welcome-message",
        from: "bot",
        text: "👋 **Welcome.** I am Aura, your pristine intelligence partner. What shall we create together today?",
      },
    ];
  });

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
    // Save to localStorage whenever messages update
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }, [messages]);

  async function streamBotReply(search, botMessageId) {
    try {
      const res = await fetch(
        `${API_URL}/user/stream-chat?search=${encodeURIComponent(search)}`
      );

      if (!res.body) throw new Error("No stream found");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Queue to hold incoming text chunks; typewriter loop drains it
      const charQueue = [];
      let streamDone = false;

      // Helper: small delay
      const delay = (ms) => new Promise((r) => setTimeout(r, ms));

      // --- Typewriter rendering loop (runs in parallel) ---
      const typewriterLoop = async () => {
        let displayText = "";
        while (!streamDone || charQueue.length > 0) {
          if (charQueue.length > 0) {
            const char = charQueue.shift();
            displayText += char;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === botMessageId ? { ...msg, text: displayText } : msg
              )
            );
            await delay(18); // typing speed per character
          } else {
            await delay(30); // wait for more data
          }
        }
      };

      // Start typewriter in background
      const typewriterPromise = typewriterLoop();

      // --- Stream reading loop ---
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

            // Detect rate limit message and show it immediately
            if (typeof cleanText === "string" && (cleanText.includes("API limit reached") || cleanText.includes("RATE_LIMIT_EXCEEDED"))) {
              streamDone = true;
              charQueue.length = 0; // clear queue
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === botMessageId
                    ? { ...msg, text: "⚠️ **API limit reached.** The Gemini AI free-tier quota has been exceeded. Please try again after some time." }
                    : msg
                )
              );
              setLoadingId(null);
              return;
            }

            // Push each character into the typewriter queue
            if (typeof cleanText === "string") {
              for (const ch of cleanText) {
                charQueue.push(ch);
              }
            }
          }
        }
        buffer = parts[parts.length - 1];
      }

      // Signal stream is finished, then wait for typewriter to drain
      streamDone = true;
      await typewriterPromise;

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
        text: currentFile ? "Parsing file..." : "...",
      },
    ]);

    setLoadingId(botId);

    try {
      const userId = localStorage.getItem("user_id");

      if (currentFile) {
        const formData = new FormData();
        formData.append("file", currentFile);

        const uploadRes = await fetch(
          `${API_URL}/user/upload-file?user_id=${userId}`,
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
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages((prev) =>
        prev.map((msg) => (msg.id === botId ? { ...msg, text: `❌ Error: ${err.message || "Failed to parse document"}` } : msg))
      );
      setLoadingId(null);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] w-full max-w-5xl mx-auto px-4 md:px-8 pt-6 pb-6">

      {/* Top Header inside main content */}
      <header className="flex items-center justify-between pb-6 mb-2">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 flex items-center gap-2">
            Aura <Sparkles size={24} className="text-zinc-300" />
          </h1>
          <p className="text-zinc-500 text-sm font-medium">Model: Aura-Omni</p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem("chat_messages");
            setMessages([
              {
                id: "welcome-message",
                from: "bot",
                text: "👋 **Welcome.** I am Aura, your pristine intelligence partner. What shall we create together today?",
              },
            ]);
          }}
          className="px-4 py-2 bg-zinc-100/80 text-zinc-600 rounded-xl text-sm font-semibold tracking-tight hover:bg-zinc-200 hover:text-black transition-all active:scale-95 cursor-pointer shadow-sm border border-zinc-200/60"
        >
          Clear Chat
        </button>
      </header>

      {/* Main Chat Box - White Card UI */}
      <div className="flex-1 w-full flex flex-col bg-white border border-zinc-200/80 rounded-[32px] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-2 relative">

        <div className="flex-1 overflow-y-auto px-6 md:px-10 py-10 flex flex-col gap-10 scroll-smooth custom-scroll bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-zinc-50/50 via-white to-white">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.98, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={`flex gap-4 max-w-[85%] ${msg.from === "user" ? "self-end flex-row-reverse" : "self-start"}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-2xl flex-shrink-0 flex items-center justify-center border shadow-sm ${msg.from === 'bot' ? 'bg-black text-white border-black' : 'bg-zinc-100 text-zinc-600 border-zinc-200'}`}>
                  {msg.from === 'bot' ? <Bot size={18} /> : <User size={18} />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`text-[1.05rem] leading-relaxed relative prose max-w-none ${msg.from === "user"
                    ? "bg-zinc-50 px-6 py-4 rounded-3xl rounded-tr-md text-zinc-800 border border-zinc-200"
                    : "py-2 text-zinc-700"
                    }`}
                >
                  <ReactMarkdown>{msg.text}</ReactMarkdown>

                  {loadingId === msg.id && (
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="inline-block w-2.5 h-4 ml-2 bg-black align-middle"
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="px-6 md:px-10 pb-8 pt-4 bg-white border-t border-zinc-100 z-10">
          <form
            className="flex items-end gap-3 bg-zinc-50 border border-zinc-200 rounded-[24px] p-2 hover:bg-zinc-100/50 transition-colors shadow-sm focus-within:bg-white focus-within:border-zinc-300 focus-within:shadow-md"
            onSubmit={handleSend}
          >
            <label className="w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-2xl text-zinc-400 cursor-pointer hover:bg-zinc-200 hover:text-black transition-all">
              <input
                type="file"
                accept=".pdf,.txt,.docx,.csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                hidden
              />
              <Paperclip size={20} />
            </label>

            <div className="flex-1 min-h-[48px] flex flex-col justify-center relative px-2">
              <input
                type="text"
                className="w-full bg-transparent border-none outline-none text-zinc-800 font-sans text-[1.1rem] py-2 placeholder-zinc-400"
                placeholder="Ask anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {file && (
                <div className="absolute bottom-[110%] left-0 mb-2 text-xs bg-black text-white px-3 py-2 rounded-xl text-ellipsis overflow-hidden whitespace-nowrap max-w-full font-medium shadow-xl ml-2 flex items-center gap-2">
                  <Paperclip size={12} /> {file.name}
                </div>
              )}
            </div>

            <button
              className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-2xl transition-all duration-300 ${input.trim() || file
                ? "bg-black text-white hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-black/20"
                : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                }`}
              type="submit"
              disabled={!input.trim() && !file}
            >
              <ArrowUp size={22} className={input.trim() || file ? "text-white" : "text-zinc-500"} />
            </button>
          </form>
          <div className="flex justify-center mt-3">
            <p className="text-xs text-zinc-400 font-medium tracking-tight">
              Aura can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
