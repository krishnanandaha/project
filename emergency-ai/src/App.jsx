import { useState } from "react";
import Emergency from "./Emergency";
import "./App.css";

function App() {
  const [start, setStart] = useState(false);

  return (
    <div className="app-bg"> 
      {start ? (
        <Emergency onExit={() => setStart(false)} />
      ) : (
        <div className="landing">
          <span className="landing-icon">🚨</span>
          <h1>Emergency <span>AI</span> Assistant</h1>
          <p>Get instant step-by-step help for banking emergencies</p>
          <button className="start-btn" onClick={() => setStart(true)}>
            Start Emergency
          </button>
        </div>
      )}
    </div>
  );
}

export default App;