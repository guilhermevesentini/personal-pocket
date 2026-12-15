import type { Vote } from "../types";

export function VoteButtons({
  value,
  onChange,
  likeLabel = "Gostei",
  dislikeLabel = "Não curtí",
}: {
  value: Vote | null;
  onChange: (vote: Vote | null) => void;
  likeLabel?: string;
  dislikeLabel?: string;
}) {
  return (
    <div className="vote-row" role="group" aria-label="Avaliação">
      <button
        type="button"
        className={value === "like" ? "vote-btn is-like on" : "vote-btn is-like"}
        aria-pressed={value === "like"}
        onClick={() => onChange(value === "like" ? null : "like")}
      >
        <span aria-hidden="true">♥</span> {likeLabel}
      </button>
      <button
        type="button"
        className={value === "dislike" ? "vote-btn is-dislike on" : "vote-btn is-dislike"}
        aria-pressed={value === "dislike"}
        onClick={() => onChange(value === "dislike" ? null : "dislike")}
      >
        <span aria-hidden="true">✕</span> {dislikeLabel}
      </button>
    </div>
  );
}
