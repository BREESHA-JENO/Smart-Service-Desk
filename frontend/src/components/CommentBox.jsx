import { useState } from "react";

export default function CommentBox({ onSubmit }) {
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (!comment) return;
    onSubmit(comment);
    setComment("");
  };

  return (
    <div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Type your reply..." />
      <button onClick={handleSubmit}>Send</button>
    </div>
  );
}
