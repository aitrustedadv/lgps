// src/components/LoginView.js
import React, { useState, useEffect } from "react";
import { TextField, Button, Paper, Typography, Alert, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import api, { saveStudentToStorage } from "../api";

export default function LoginView() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [humanCheck, setHumanCheck] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const generateCaptcha = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setCaptcha(result);
  };

  useEffect(() => generateCaptcha(), []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (humanCheck !== captcha) {
      setMessage({ type: "error", text: "Human check failed." });
      generateCaptcha();
      return;
    }

    try {
      const student = await api.loginStudent(email, password);
      saveStudentToStorage(student);

      setMessage({
        type: "success",
        text: `Welcome ${student.name}. Redirecting to Dashboard...`
      });

      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Login failed" });
      generateCaptcha();
    }
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
      <Typography variant="h5" gutterBottom>Login</Typography>
      {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      <Box component="form" onSubmit={handleLogin} sx={{ display: "grid", gap: 2 }}>
        <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <Box>
          <Typography variant="body2">
            Type the following to prove you are human: <strong>{captcha}</strong>
          </Typography>
          <TextField value={humanCheck} onChange={(e) => setHumanCheck(e.target.value)} sx={{ mt: 1 }} required />
        </Box>

        <Button type="submit" variant="contained">Login</Button>
      </Box>
    </Paper>
  );
}
