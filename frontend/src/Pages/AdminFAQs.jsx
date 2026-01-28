import { useState } from "react";
import api from "../api/axios";

export default function AdminFAQs() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const submit = async () => {
    await api.post("/kb/faqs/create/", { question, answer });
    alert("FAQ added");
  };

  return (
    <>
      <h3>Add FAQ</h3>
      <input placeholder="Question" onChange={e => setQuestion(e.target.value)} />
      <textarea placeholder="Answer" onChange={e => setAnswer(e.target.value)} />
      <button onClick={submit}>Save</button>
    </>
  );
}
