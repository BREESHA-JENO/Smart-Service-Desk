import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchKB } from "../api/ragApi";

const KBSearch = () => {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!query) return;
    const res = await searchKB(query);
    setAnswer(res.answer || "No answer found");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h3>Knowledge Base</h3>

      <input
        placeholder="Ask a question..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <button onClick={handleSearch}>Search</button>

      {answer && (
        <>
          <p>{answer}</p>
          <button
            onClick={() =>
              navigate("/user/create-ticket", {
                state: { prefillDescription: query + "\n\n" + answer },
              })
            }
          >
            Raise Ticket
          </button>
        </>
      )}
    </div>
  );
};

export default KBSearch;
