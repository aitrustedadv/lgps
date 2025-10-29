// src/components/StudentInfo.js
import React, { useState, useEffect } from "react";
import { Paper, Typography, TextField, Button, Box, MenuItem, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import api, { getStudentFromStorage } from "../api";

const genders = [
  { value: "female" },
  { value: "male" },
  { value: "non-binary" },
  { value: "prefer_not" },
];

export default function StudentInfo() {
  const navigate = useNavigate();
  const stored = getStudentFromStorage();

  const [form, setForm] = useState({
    id: stored?.id || "", // DynamoDB primary key
    gender: "",
    dob: "",
    institute: "",
    study_field: "",
    grad_date: "",
    gpa: "",
  });

  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!stored) {
      navigate("/login");
    } else {
      setForm((s) => ({ ...s, id: stored.id })); // ensure `id` is present
    }
  }, [stored, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    try {
      // API expects `id` as the primary key
      await api.post("/student-info", form);

      setMessage({ type: "success", text: "Profile saved. Proceed to quizzes." });

      // Navigate to quiz page with stored student info
      setTimeout(() => navigate("/quiz", { state: { student: stored } }), 900);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to save profile",
      });
    }
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h5" gutterBottom>🧾 Student Info</Typography>
      {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
        <TextField select label="Gender" name="gender" value={form.gender} onChange={handleChange}>
          {genders.map((g) => (
            <MenuItem key={g.value} value={g.value}>{g.value}</MenuItem>
          ))}
        </TextField>

        <TextField
          label="Date of birth"
          name="dob"
          type="date"
          value={form.dob}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
        />
        <TextField label="Institution" name="institute" value={form.institute} onChange={handleChange} />
        <TextField label="Field of study" name="study_field" value={form.study_field} onChange={handleChange} />
        <TextField
          label="Expected graduation date"
          name="grad_date"
          type="date"
          value={form.grad_date}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
        />
        <TextField label="GPA (optional)" name="gpa" value={form.gpa} onChange={handleChange} />

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button type="submit" variant="contained">Save & Continue</Button>
          <Button variant="outlined" onClick={() => navigate("/dashboard")}>Skip for now</Button>
        </Box>
      </Box>
    </Paper>
  );
}
