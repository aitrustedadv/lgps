// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Container } from "@mui/material";
import Register from "./components/Register";
import LoginView from "./components/LoginView";
import StudentInfo from "./components/StudentInfo";
import QuizPage from "./components/Quiz/QuizView";
import RecommendationPage from "./components/RecommendationPage";
import Dashboard from "./components/Dashboard";
import { getStudentFromStorage, clearStudentFromStorage } from "./api";

function TopBar() {
  const student = getStudentFromStorage();

  const handleLogout = () => {
    clearStudentFromStorage();
    window.location.href = "/login";
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          LifetimeGPS
        </Typography>

        {!student && (
          <>
            <Button color="inherit" component={Link} to="/register">Register</Button>
            <Button color="inherit" component={Link} to="/login">Login</Button>
          </>
        )}

        {student && (
          <>
            <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
            <Button color="inherit" onClick={handleLogout}>Logout</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  return (
    <Router>
      <TopBar />
      <Container sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<LoginView />} />
          <Route path="/student-info" element={<StudentInfo />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/recommendation" element={<RecommendationPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Container>
    </Router>
  );
}
