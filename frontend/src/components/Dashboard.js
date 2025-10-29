// src/components/Dashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const TOTAL_QUIZZES = 5;

function Dashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [quizStatus, setQuizStatus] = useState([]);

  useEffect(() => {
    const s = api.getStudentFromStorage();
    if (!s) {
      navigate("/login");
      return;
    }
    setStudent(s);

    api.getQuiz(s.student_id)
      .then((data) => {
        const completed = data?.completed_quizzes || [];
        const status = Array.from({ length: TOTAL_QUIZZES }).map((_, index) => ({
          quiz_id: index + 1,
          completed: completed.includes(index + 1),
        }));
        setQuizStatus(status);
      })
      .catch(() => {
        const status = Array.from({ length: TOTAL_QUIZZES }).map((_, index) => ({
          quiz_id: index + 1,
          completed: false,
        }));
        setQuizStatus(status);
      });
  }, [navigate]);

  if (!student) return null;

  return (
    <div>
      <h1>Welcome, {student.name}</h1>
      <h3>Select a quiz:</h3>
      <div>
        {quizStatus.map((q) => (
          <button
            key={q.quiz_id}
            disabled={q.completed}
            onClick={() => navigate(`/quiz/${q.quiz_id}`)}
            style={{ margin: "10px", padding: "10px" }}
          >
            {q.completed ? `Quiz ${q.quiz_id} ✅` : `Take Quiz ${q.quiz_id}`}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
