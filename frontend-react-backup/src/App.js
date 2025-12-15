import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/")
      .then(res => res.text())
      .then(data => setMsg(data));
  }, []);

  return (
    <div className="container">
      <h1>ResilienceHub</h1>
      <p className="tagline">A real working MERN project</p>

      <div className="card">
        <h3>Backend Response</h3>
        <p>{msg}</p>
        <button>Get Started</button>
      </div>
    </div>
  );
}

export default App;
