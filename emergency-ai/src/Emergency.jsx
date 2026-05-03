import { useState, useEffect } from "react";

const QUICK_OPTIONS = [
  { label: "💳 Lost Card", value: "lost card" },
  { label: "⚠️ UPI Fraud", value: "upi fraud" },
  { label: "🔓 Account Hack", value: "account hack" },
  { label: "🏥 Medical Emergency", value: "medical emergency" },
  { label: "✈️ Lost Passport", value: "lost passport" },
  { label: "💰 Financial Help", value: "financial help" },
];

function Emergency({ onExit }) {
  const [problem, setProblem] = useState("");
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [listening, setListening] = useState(false);
  useEffect(() => {
  if (steps.length > 0 && !done) {
    window.speechSynthesis.cancel();
    setTimeout(() => {
      const msg = new SpeechSynthesisUtterance(steps[currentStep]);
      msg.lang = "en-US";
      msg.volume = 1;
      msg.rate = 0.85;
      window.speechSynthesis.speak(msg);
    }, 100);
  }
}, [currentStep, steps]);

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = "en-US";
    msg.volume = 1;
    msg.rate = 0.9;
    msg.pitch = 1;
    window.speechSynthesis.speak(msg);
  };

  const fixInput = (text) => {
    const t = text.toLowerCase();
    if (t.includes("lost card") || t.includes("last call") || t.includes("lost car")) return "lost card";
    if (t.includes("upi") || t.includes("fraud")) return "upi fraud";
    if (t.includes("account") || t.includes("hack")) return "account hack";
    if (t.includes("medical") || t.includes("hospital") || t.includes("emergency")) return "medical emergency";
    if (t.includes("passport") || t.includes("pass")) return "lost passport";
    if (t.includes("financial") || t.includes("money")) return "financial help";
    return text;
  };

  const startVoice = () => {
    setError("");
    const SR = window.webkitSpeechRecognition || window.SpeechRecognition;
    if (!SR) { setError("Use Chrome!"); return; }
    const r = new SR();
    r.lang = "en-US";
    r.continuous = false;
    r.interimResults = false;
    setListening(true);
    r.onresult = (e) => {
      const heard = e.results[0][0].transcript;
      setProblem(fixInput(heard));
      setListening(false);
    };
    r.onerror = () => {
      setError("Speak again clearly!");
      setListening(false);
    };
    r.onend = () => setListening(false);
    r.start();
  };

  const generateSteps = async () => {
    if (!problem.trim()) return;
    setLoading(true);
    setError("");
    setSteps([]);
    setCurrentStep(0);
    setDone(false);
    try {
      const res = await fetch("http://192.168.7.247:5000/api/get-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem }),
      });
      const data = await res.json();
      if (data.error) { setError("AI failed!"); return; }
      setSteps(data.steps);
    } catch {
      setError("Backend not running!");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setDone(true);
    }
  };

  const handleRestart = () => {
    window.speechSynthesis.cancel();
    setProblem("");
    setSteps([]);
    setCurrentStep(0);
    setDone(false);
    setError("");
  };

  const progress = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0;

  return (
    <div className="app-bg">
      <div className="card">

        <div className="card-header">
          <span>🚨</span>
          <h2>Emergency Mode</h2>
          <button className="back-btn" onClick={onExit}>← Back</button>
        </div>

        <button className="panic-btn" onClick={() => {
          setProblem("medical emergency");
          setTimeout(generateSteps, 200);
        }}>🆘 NEED HELP!!</button>

        <div style={{ display:"flex", gap:"8px", marginBottom:"14px" }}>
          <input
            className="input-field"
            style={{ marginBottom:0 }}
            type="text"
            placeholder="Describe your problem..."
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generateSteps()}
          />
          <button className="mic-btn" onClick={startVoice}>
            {listening ? "🔴" : "🎤"}
          </button>
        </div>

        {listening && (
          <p style={{ color:"#ff4040", fontSize:"13px", marginBottom:"10px" }}>
            🎤 Listening... speak now!
          </p>
        )}

        <div className="quick-btns">
          {QUICK_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              className={`quick-btn ${problem === opt.value ? "active" : ""}`}
              onClick={() => setProblem(opt.value)}
            >{opt.label}</button>
          ))}
        </div>

        <button
          className="get-help-btn"
          onClick={generateSteps}
          disabled={loading || !problem.trim()}
        >{loading ? "AI thinking..." : "🆘 Get Help"}</button>

        {loading && (
          <div className="loading-dots">
            <span className="dot"/>
            <span className="dot"/>
            <span className="dot"/>
          </div>
        )}

        {error && <div className="error-msg">{error}</div>}

        {steps.length > 0 && !done && (
          <div className="steps-section">
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width:`${progress}%` }}/>
            </div>
            <p className="step-label">Step {currentStep + 1} of {steps.length}</p>
            <h3 className="step-text">{steps[currentStep]}</h3>

            <div className="nav-row">
              {currentStep > 0 && (   
                <button className="nav-btn"
                  onClick={() => setCurrentStep(currentStep - 1)}>
                  ← Prev
                </button>
              )}
              <button className="nav-btn next" onClick={handleNext}>
                {currentStep < steps.length - 1 ? "Next →" : "Done ✓"}
              </button>
            </div>
          </div>
        )}

        {done && (
          <div className="done-state">
            <span className="done-icon">✅</span>
            <h3>All steps completed!</h3>
            <p>Stay calm — you did the right thing!</p>
            <button
              onClick={() => speak("All steps completed! Stay calm! You have taken all the right actions!")}
              style={{
                width:"100%",
                padding:"12px",
                marginBottom:"12px",
                background:"#1DB954",
                color:"white",
                border:"none",
                borderRadius:"12px",
                fontSize:"15px",
                fontWeight:"700",
                cursor:"pointer"
              }}
            >🔊 Hear Completion Message</button>
            <button className="restart-btn" onClick={handleRestart}>
              Start New Emergency
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default Emergency;