"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  // ---------------- UPLOAD ----------------
  const uploadFile = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    await fetch("http://localhost:8000/upload", {
      method: "POST",
      body: formData,
    });

    alert("Document uploaded successfully");
  };

  // ---------------- CHAT ----------------
  const askQuestion = async () => {
    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question,
        }),
      });

      const data = await res.json();
      setAnswer(data.answer);

    } catch (err) {
      console.log(err);
      alert("Backend not connected");
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <h1>📄 Document Chatbot</h1>

      {/* upload */}
      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />
      <button onClick={uploadFile}>Upload</button>

      <hr style={{ margin: "20px 0" }} />

      {/* chat */}
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask question..."
        style={{ padding: 8, width: 300 }}
      />

      <button onClick={askQuestion}>Ask</button>

      <h3>Answer:</h3>
      <p>{answer}</p>
    </div>
  );
}