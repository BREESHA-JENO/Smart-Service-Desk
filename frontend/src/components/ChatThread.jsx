import { useEffect, useState } from "react";
import CommentInput from "../components/CommentInput";
import { getTicketDetail, addComment } from "../api/ticketApi";

export default function ChatThread({ ticketId }) {
  const [ticket, setTicket] = useState(null);

  const loadTicket = async () => {
    const res = await getTicketDetail(ticketId);
    setTicket(res.data);
  };

  useEffect(() => {
    loadTicket();
    // TODO: Replace with WebSocket for real-time updates
  }, [ticketId]);

  const handleComment = async (text) => {
    await addComment(ticketId, text);
    loadTicket();
  };

  if (!ticket) return <p>Loading...</p>;

  return (
    <div>
      <h3>{ticket.subject}</h3>
      <div style={{ maxHeight: "300px", overflowY: "auto" }}>
        {ticket.comments.map(c => (
          <p key={c.id}><b>{c.user_name}:</b> {c.comment}</p>
        ))}
      </div>
      <CommentInput onSubmit={handleComment} />
    </div>
  );
}
