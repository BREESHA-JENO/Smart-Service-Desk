import { useState } from "react";
import { postComment } from "../api/ticketApi";

const AgentReplyBox = ({ ticketId, onCommentAdded }) => {
  const [comment, setComment] = useState("");

  const handleSubmit = async () => {
    if (!comment) return;
    await postComment(ticketId, comment);
    setComment("");
    onCommentAdded(); // refresh thread
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <textarea
        placeholder="Type your reply..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        style={{ width: "100%", height: "80px" }}
      />
      <button onClick={handleSubmit} style={{ marginTop: "5px" }}>Reply</button>
    </div>
  );
};

export default AgentReplyBox;
