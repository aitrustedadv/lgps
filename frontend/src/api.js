// src/api.js
const API_BASE = "https://88kpssxzrj.execute-api.ap-southeast-2.amazonaws.com/Prod";

// Helper to handle responses
async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    const message = data.message || data.error || "Request failed";
    throw new Error(message);
  }
  return data;
}

// API Calls

export async function registerStudent(name, email, password) {
  const res = await fetch(`${API_BASE}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(res);
}

export async function loginStudent(email, password) {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await handleResponse(res);

  const student = data.student;
  if (!student || !student.id) {
    throw new Error("Invalid login response. Student ID missing.");
  }
  return student;
}

export async function submitQuiz(student_id, answers) {
  const res = await fetch(`${API_BASE}/quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_id, answers }),
  });
  return handleResponse(res);
}

export async function getQuiz(student_id) {
  const res = await fetch(`${API_BASE}/quiz?student_id=${student_id}`);
  return handleResponse(res);
}

export async function getStudents() {
  const res = await fetch(`${API_BASE}/students`);
  return handleResponse(res);
}

// Local storage helpers

export function saveStudentToStorage(student) {
  localStorage.setItem("student", JSON.stringify(student));
}

export function getStudentFromStorage() {
  const stored = localStorage.getItem("student");
  return stored ? JSON.parse(stored) : null;
}

export function clearStudentFromStorage() {
  localStorage.removeItem("student");
}

// Default export
export default {
  registerStudent,
  loginStudent,
  submitQuiz,
  getQuiz,
  getStudents,
  saveStudentToStorage,
  getStudentFromStorage,
  clearStudentFromStorage,
};
