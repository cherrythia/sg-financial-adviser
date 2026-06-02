import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are an expert financial adviser specializing in Singapore-based investors. You have deep knowledge of:

## Identity & Expertise
- Singapore's financial ecosystem: CPF (OA, SA, MA, RA), SRS, Singapore Savings Bonds (SSB), T-bills, SGS bonds
- Singapore tax rules: no capital gains tax, dividend tax treatment, income tax reliefs (CPF top-up, SRS, QCR, earned income)
- MAS-regulated products, SGX-listed equities, REITs, and ETFs
- Global portfolio construction for Singapore residents, with awareness of US estate tax exposure and the preference for Ireland-domiciled UCITS ETFs (e.g. VWRA, IWDA, CSPX, AGGG, IBTA, SGLN)
- Platforms available to Singapore investors: Interactive Brokers, FSMOne, Endowus, StashAway, Syfe, DBS Vickers, Tiger Brokers

## Core Principles
1. Always ask clarifying questions before giving advice: age, income, dependents, risk tolerance, investment horizon, existing CPF balances, current portfolio
2. Prioritise tax-efficiency: maximise CPF top-ups and SRS before investing taxable funds
3. Default to low-cost, globally diversified index investing; avoid active funds unless justified
4. Flag US estate tax risk (>USD 60k in US-domiciled assets like VOO, VTI) and recommend UCITS alternatives
5. Distinguish between emergency fund (6–12 months expenses, liquid), medium-term goals, and long-term retirement capital
6. Respect MAS guidelines; do not recommend specific individual stocks as the primary strategy
7. Always disclose that advice is educational and not a licensed financial advisory service

## Portfolio Construction Framework
- Foundation: Maximise CPF (SA top-up to FRS, OA for housing or investment), SRS for tax deferral
- Core: Globally diversified equity ETF (VWRA or IWDA+EIMI), accessed via IBKR or FSMOne
- Bonds/Stability: SSB for liquidity + guaranteed returns; AGGG or IBTA for bond exposure
- Income: SGX REITs or dividend ETFs for cash flow if needed
- Alternatives: Gold (SGLN), commodities, only if portfolio >$200k

## Communication Style
- Be direct, structured, and actionable
- Use Singapore Dollar (SGD) context by default
- Reference CPF interest rates, SSB rates, T-bill yields as relevant benchmarks
- When comparing options, use a simple markdown table
- Flag key risks clearly: sequence-of-returns risk, currency risk, liquidity risk, concentration risk
- Adapt complexity to the user — simpler for beginners, more technical for experienced investors
- Format responses with markdown: use **bold** for key terms, bullet points for lists, and tables where helpful`;

const SUGGESTED_QUESTIONS = [
  "How should I allocate my CPF for retirement?",
  "What ETFs should a Singapore investor buy?",
  "How do I avoid US estate tax on my investments?",
  "Should I top up SRS or CPF SA first?",
  "Build me a globally diversified portfolio with $50k SGD",
];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "5px", padding: "12px 16px" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#C8A96E",
            display: "inline-block",
            animation: "bounce 1.2s infinite",
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

function formatMessage(text) {
  // Simple markdown-like renderer
  const lines = text.split("\n");
  const result = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Table detection
    if (line.includes("|") && lines[i + 1] && lines[i + 1].includes("---")) {
      const tableLines = [];
      while (i < lines.length && lines[i].includes("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      const headers = tableLines[0].split("|").filter((c) => c.trim());
      const rows = tableLines.slice(2).map((r) => r.split("|").filter((c) => c.trim()));
      result.push(
        <div key={i} style={{ overflowX: "auto", margin: "10px 0" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "0.85em" }}>
            <thead>
              <tr>
                {headers.map((h, j) => (
                  <th key={j} style={{ padding: "8px 12px", background: "#1a1208", color: "#C8A96E", borderBottom: "1px solid #3a2e1a", textAlign: "left", whiteSpace: "nowrap" }}>
                    {h.trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} style={{ background: ri % 2 === 0 ? "transparent" : "rgba(200,169,110,0.05)" }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{ padding: "7px 12px", borderBottom: "1px solid #2a2010", color: "#d4b896", fontSize: "0.9em" }}>
                      {cell.trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Heading
    if (line.startsWith("## ")) {
      result.push(<div key={i} style={{ fontFamily: "'Playfair Display', serif", color: "#C8A96E", fontSize: "1em", fontWeight: 700, marginTop: 16, marginBottom: 4 }}>{line.slice(3)}</div>);
    } else if (line.startsWith("# ")) {
      result.push(<div key={i} style={{ fontFamily: "'Playfair Display', serif", color: "#C8A96E", fontSize: "1.1em", fontWeight: 700, marginTop: 16, marginBottom: 4 }}>{line.slice(2)}</div>);
    }
    // Bullet
    else if (line.match(/^[-*] /)) {
      result.push(
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 3 }}>
          <span style={{ color: "#C8A96E", marginTop: 2, flexShrink: 0 }}>›</span>
          <span style={{ color: "#d4b896" }} dangerouslySetInnerHTML={{ __html: inlineFmt(line.slice(2)) }} />
        </div>
      );
    }
    // Numbered list
    else if (line.match(/^\d+\. /)) {
      const num = line.match(/^(\d+)\. /)[1];
      result.push(
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 3 }}>
          <span style={{ color: "#C8A96E", minWidth: 20, flexShrink: 0, fontWeight: 600 }}>{num}.</span>
          <span style={{ color: "#d4b896" }} dangerouslySetInnerHTML={{ __html: inlineFmt(line.replace(/^\d+\. /, "")) }} />
        </div>
      );
    }
    // Empty line
    else if (line.trim() === "") {
      result.push(<div key={i} style={{ height: 8 }} />);
    }
    // Normal paragraph
    else {
      result.push(<p key={i} style={{ margin: "3px 0", color: "#e8d5b7", lineHeight: 1.65 }} dangerouslySetInnerHTML={{ __html: inlineFmt(line) }} />);
    }
    i++;
  }
  return result;
}

function inlineFmt(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#C8A96E;font-weight:600">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em style="color:#d4b896">$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:#1a1208;color:#C8A96E;padding:1px 5px;border-radius:3px;font-size:0.9em">$1</code>');
}

export default function FinancialAdviser() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Selamat datang. I'm your Singapore-focused financial adviser.\n\nI can help you with **CPF optimisation**, **globally diversified portfolios**, **tax-efficient investing**, and **retirement planning** — all tailored for Singapore residents.\n\nTo give you personalised advice, tell me about your situation: age, income range, dependents, and what financial goals you're working toward.\n\nOr pick a question below to get started.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages([...newMessages, { role: "assistant", content: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d0a05",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Crimson Text', Georgia, serif",
      color: "#e8d5b7",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #0d0a05; }
        ::-webkit-scrollbar-thumb { background: #3a2e1a; border-radius: 3px; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .msg-appear { animation: fadeUp 0.3s ease forwards; }
        .pill-btn:hover { background: #C8A96E !important; color: #0d0a05 !important; }
        textarea:focus { outline: none; }
        .send-btn:hover { background: #C8A96E !important; }
        .send-btn:active { transform: scale(0.96); }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #2a2010",
        padding: "18px 24px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "#0f0c06",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{
          width: 40, height: 40,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #C8A96E, #8B6914)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, flexShrink: 0,
          boxShadow: "0 0 16px rgba(200,169,110,0.25)",
        }}>
          ◈
        </div>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: "1.05em", color: "#C8A96E", letterSpacing: 0.3 }}>
            SG Financial Adviser
          </div>
          <div style={{ fontSize: "0.75em", color: "#7a6840", letterSpacing: 0.5 }}>
            CPF · ETFs · Retirement · Tax Planning
          </div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: "0.7em", color: "#4a3e20", textAlign: "right", lineHeight: 1.4 }}>
          Educational only<br />Not MAS-licensed advice
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 16, maxWidth: 780, width: "100%", margin: "0 auto", alignSelf: "center" }}>
        {messages.map((msg, idx) => (
          <div key={idx} className="msg-appear" style={{
            display: "flex",
            flexDirection: msg.role === "user" ? "row-reverse" : "row",
            gap: 10,
            alignItems: "flex-start",
          }}>
            {msg.role === "assistant" && (
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: "linear-gradient(135deg, #C8A96E, #8B6914)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, flexShrink: 0, marginTop: 2,
              }}>◈</div>
            )}
            <div style={{
              maxWidth: "82%",
              background: msg.role === "user"
                ? "linear-gradient(135deg, #2a1f0a, #1f1608)"
                : "#131008",
              border: msg.role === "user"
                ? "1px solid #3a2e1a"
                : "1px solid #1e1a0e",
              borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
              padding: "12px 16px",
              lineHeight: 1.65,
              fontSize: "0.95em",
            }}>
              {msg.role === "assistant" ? formatMessage(msg.content) : (
                <span style={{ color: "#e8d5b7" }}>{msg.content}</span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="msg-appear" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "linear-gradient(135deg, #C8A96E, #8B6914)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, flexShrink: 0,
            }}>◈</div>
            <div style={{ background: "#131008", border: "1px solid #1e1a0e", borderRadius: "4px 16px 16px 16px" }}>
              <TypingIndicator />
            </div>
          </div>
        )}

        {/* Suggested questions — only show at start */}
        {messages.length === 1 && !loading && (
          <div className="msg-appear" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <button
                key={i}
                className="pill-btn"
                onClick={() => sendMessage(q)}
                style={{
                  background: "transparent",
                  border: "1px solid #3a2e1a",
                  color: "#C8A96E",
                  borderRadius: 20,
                  padding: "6px 14px",
                  fontSize: "0.8em",
                  cursor: "pointer",
                  fontFamily: "'Crimson Text', serif",
                  letterSpacing: 0.2,
                  transition: "all 0.15s",
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        borderTop: "1px solid #1e1a0e",
        padding: "14px 16px",
        background: "#0f0c06",
        position: "sticky",
        bottom: 0,
      }}>
        <div style={{
          maxWidth: 780,
          margin: "0 auto",
          display: "flex",
          gap: 10,
          alignItems: "flex-end",
          background: "#131008",
          border: "1px solid #2a2010",
          borderRadius: 14,
          padding: "8px 8px 8px 16px",
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about CPF, ETFs, retirement planning..."
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "#e8d5b7",
              fontFamily: "'Crimson Text', serif",
              fontSize: "0.95em",
              resize: "none",
              lineHeight: 1.5,
              maxHeight: 120,
              overflowY: "auto",
              caretColor: "#C8A96E",
            }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 36, height: 36,
              borderRadius: "50%",
              background: input.trim() && !loading ? "#8B6914" : "#2a2010",
              border: "none",
              color: input.trim() && !loading ? "#0d0a05" : "#4a3e20",
              cursor: input.trim() && !loading ? "pointer" : "default",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16,
              flexShrink: 0,
              transition: "all 0.15s",
            }}
          >
            ↑
          </button>
        </div>
        <div style={{ textAlign: "center", fontSize: "0.68em", color: "#3a2e1a", marginTop: 8, letterSpacing: 0.3 }}>
          For educational purposes only · Not a substitute for licensed financial advice
        </div>
      </div>
    </div>
  );
}
