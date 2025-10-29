import React from "react";

export default function SectorQuestion({ sector, answers, onAnswer }) {
  if (sector.type === "slider_total_100") {
    return (
      <div>
        <p>👉 Allocate 100 total points</p>
        {sector.choices.map((choice, index) => (
          <div key={index}>
            <label>{choice}: </label>
            <input
              type="number"
              min="0"
              max="100"
              value={answers[index] || ""}
              onChange={(e) => onAnswer(index, Number(e.target.value))}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {sector.questions.map((q) => (
        <div key={q.id} style={{ marginBottom: "10px" }}>
          <p><strong>{q.question || q.statement}</strong></p>
          {q.options && q.options.map((opt) => (
            <button
              key={opt.key}
              className={answers[q.id] === opt.key ? "selected" : ""}
              onClick={() => onAnswer(q.id, opt.key)}
            >
              {opt.key}: {opt.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
