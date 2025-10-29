import React, { useState, useEffect } from "react";
import { Paper, Typography, Button, List, ListItem, ListItemText, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import api, { getStudentFromStorage } from "../api";

export default function RecommendationPage() {
  const navigate = useNavigate();
  const student = getStudentFromStorage();
  const [careers, setCareers] = useState(null);
  const [message, setMessage] = useState(null);

    useEffect(() => {
    if (!student) { navigate("/login"); return; }

    const fetchRec = async () => {
        try {
        const data = await api.getRecommendations(student.id);
        setCareers(data.recommendations || []);
        } catch (err) {
        setMessage({ type: "error", text: err.message || "Failed to get recommendation" });
        }
    };
    fetchRec();
    }, [student, navigate]);


  return (
    <Paper sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h5">🏆 Your Recommendations</Typography>
      {message && <Alert severity={message.type} sx={{ my: 2 }}>{message.text}</Alert>}
      {!careers && !message && <Typography sx={{ mt: 2 }}>Computing recommendation...</Typography>}
      {careers && (
        <List>
          {careers.map((c, idx) => (
            <ListItem key={idx}>
              <ListItemText primary={`${idx + 1}. ${c}`} />
            </ListItem>
          ))}
        </List>
      )}
      <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
    </Paper>
  );
}
