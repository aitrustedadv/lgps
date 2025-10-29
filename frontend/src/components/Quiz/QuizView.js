import React, { useState, useEffect } from "react";
import api, { getStudentFromStorage } from "../../api";
import sector1 from "../../data/sector1.json";
import sector2 from "../../data/sector2.json";
import sector3 from "../../data/sector3.json";
import sector4 from "../../data/sector4.json";
import sector5 from "../../data/sector5.json";
import SectorQuestion from "./SectorQuestion";
import ProgressBar from "./ProgressBar";

const quizSectors = [sector1, sector2, sector3, sector4, sector5];

export default function QuizView() {
  const student = getStudentFromStorage();
  const [currentSectorIndex, setCurrentSectorIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    async function fetchQuizProgress() {
      try {
        const res = await api.getQuiz(student.id);
        setCompleted(res.completed_quizzes || []);
      } catch (err) {
        console.log("No completed quizzes yet");
      }
    }
    fetchQuizProgress();
  }, [student.id]);

  const currentSector = quizSectors[currentSectorIndex];
  const quiz_id = currentSectorIndex + 1; 

  const handleAnswer = (qId, value) => {
    setAnswers(prev => ({
      ...prev,
      [`sector${quiz_id}`]: {
        ...prev[`sector${quiz_id}`],
        [qId]: value,
      },
    }));
  };

  const nextSector = () => {
    setCurrentSectorIndex(i => i + 1);
  };

  const submitSector = async () => {
    try {
      await api.submitQuiz(student.id, quiz_id, answers[`sector${quiz_id}`]);
      alert(`✅ Sector ${quiz_id} submitted`);
      setCompleted(prev => [...prev, quiz_id]);

      if (quiz_id < quizSectors.length) {
        nextSector();
      } else {
        alert("🎉 You finished all quizzes. Recommendations unlocked soon!");
      }
    } catch (err) {
      console.error(err);
      alert("❌ Failed to save quiz");
    }
  };

  const sectorAnswers = answers[`sector${quiz_id}`] || {};
  const completedQuestions = Object.keys(sectorAnswers).length;
  const totalQuestions = currentSector.questions.length;
  const isSectorDone = completedQuestions === totalQuestions;
  const alreadySubmitted = completed.includes(quiz_id);

  return (
    <div className="quiz-container">
      <ProgressBar current={currentSectorIndex + 1} total={quizSectors.length} />
      <h2>{currentSector.title}</h2>
      
      {alreadySubmitted ? (
        <p>✅ You already submitted this sector</p>
      ) : (
        <>
          <SectorQuestion
            sector={currentSector}
            answers={sectorAnswers}
            onAnswer={handleAnswer}
          />

          {isSectorDone && (
            <button className="submit-btn" onClick={submitSector}>
              🚀 Submit Sector
            </button>
          )}
        </>
      )}
    </div>
  );
}
