import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    {
      id: crypto.randomUUID(),
      from: "bot",
      text: "👋 **Welcome!** Ask me anything.",
    },
  ]);

  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const chatEndRef = useRef(null);

  // ✅ Persist user_id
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

  // 🔥 STREAM FUNCTION
  async function streamBotReply(search, botMessageId) {
    try {
      const res = await fetch(
        `http://localhost:8000/user/stream-chat?search=${encodeURIComponent(search)}`
      );

      if (!res.body) throw new Error("No stream found");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // 🔥 small delay helper
      const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
              // Fallback to raw text if not JSON
            }

            // ✅ Update text directly from stream chunk (Remove '🤔 ' on first chunk)
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === botMessageId
                  ? { ...msg, text: msg.text === "🤔 " ? cleanText : msg.text + cleanText }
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
          msg.id === botMessageId
            ? { ...msg, text: "❌ Error generating response." }
            : msg
        )
      );
    } finally {
      setLoadingId(null);
    }
  }

  // 🚀 SEND HANDLER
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
        text: currentFile ? "📂 Uploading file..." : "🤔 ",
      },
    ]);

    setLoadingId(botId);

    try {
      const userId = localStorage.getItem("user_id");

      // 1️⃣ Upload file
      if (currentFile) {
        const formData = new FormData();
        formData.append("file", currentFile);

        const uploadRes = await fetch(
          `http://localhost:8000/user/upload-file?user_id=${userId}`,
          {
            method: "POST",
            body: formData,
          },
        );

        const data = await uploadRes.json();

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botId ? { ...msg, text: data.message } : msg,
          ),
        );

        setLoadingId(null);
        return;
      }

      // 2️⃣ Stream search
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
    <div className="app">
      <div className="gpt-layout">
        <div className="gpt-main">
          <div className="gpt-main-header">
            <h1>AI Assistant</h1>
          </div>

          <div className="gpt-chat-wrapper">
            <div className="gpt-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`gpt-message ${msg.from === "user" ? "from-user" : "from-bot"
                    }`}
                >
                  <div className="gpt-avatar">
                    {msg.from === "user" ? "U" : "AI"}
                  </div>

                  <div className="gpt-bubble">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                    {loadingId === msg.id && <span className="cursor">▋</span>}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="gpt-composer-container">
              <form className="gpt-composer" onSubmit={handleSend}>
                <label className="gpt-upload">
                  📎
                  <input
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>

                <div className="gpt-input-wrap">
                  <input
                    className="gpt-input"
                    type="text"
                    placeholder="Message AI..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  {file && <div className="gpt-file-name">📄 {file.name}</div>}
                </div>

                <button className="gpt-send" type="submit">
                  ➤
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
