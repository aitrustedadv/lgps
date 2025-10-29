// src/components/Register.js

import React, { useState, useEffect } from "react";
import { TextField, Button, Box, Typography, Alert, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import api, { saveStudentToStorage } from "../api";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    humanCheck: "",
  });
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

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage(null);

  if (!form.name || !form.email || !form.password || !form.confirmPassword || !form.humanCheck) {
    setMessage({ type: "error", text: "All fields required." });
    return;
  }
  if (!form.email.includes("@")) {
    setMessage({ type: "error", text: "Invalid email." });
    return;
  }
  if (form.password !== form.confirmPassword) {
    setMessage({ type: "error", text: "Passwords do not match." });
    return;
  }
  if (form.humanCheck !== captcha) {
    setMessage({ type: "error", text: "Human check failed." });
    generateCaptcha();
    return;
  }

  try {
    const student = await api.registerStudent(form.name, form.email, form.password);
    saveStudentToStorage(student);
    setMessage({ type: "success", text: "Registered. Redirecting to profile..." });

    setTimeout(() => navigate("/student-info", { state: { student } }), 900);
  } catch (err) {
    setMessage({ type: "error", text: err.message || "Failed to register" });
  }
};


  return (
    <Paper sx={{ p: 3, maxWidth: 700, mx: "auto" }}>
      <Typography variant="h5" gutterBottom>🎓 Register</Typography>
      {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
        <TextField label="Full name" name="name" value={form.name} onChange={handleChange} fullWidth />
        <TextField label="Email" name="email" value={form.email} onChange={handleChange} type="email" fullWidth />
        <TextField label="Password" name="password" value={form.password} onChange={handleChange} type="password" fullWidth />
        <TextField label="Confirm password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} type="password" fullWidth />

        <Box>
          <Typography variant="body2">Type the following to prove you are human: <strong>{captcha}</strong></Typography>
          <TextField name="humanCheck" value={form.humanCheck} onChange={handleChange} fullWidth sx={{ mt: 1 }} />
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button type="submit" variant="contained">Register & Continue</Button>
          <Button variant="outlined" onClick={() => { setForm({ name: "", email: "", password: "", confirmPassword: "", humanCheck: "" }); generateCaptcha(); }}>Reset</Button>
        </Box>
      </Box>
    </Paper>
  );
}
