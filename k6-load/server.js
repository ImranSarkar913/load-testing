const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'mcqs.json');

app.get('/mcqs', (req, res) => {
  fs.readFile(DATA_FILE, 'utf-8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read MCQ data' });
    }
    try {
      const mcqs = JSON.parse(data);
      res.json(mcqs);
    } catch (parseErr) {
      res.status(500).json({ error: 'Invalid MCQ data format' });
    }
  });
});

app.get('/mcqs/:id', (req, res) => {
  fs.readFile(DATA_FILE, 'utf-8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read MCQ data' });
    }
    const mcqs = JSON.parse(data);
    const mcq = mcqs.find((m) => m.id === Number(req.params.id));
    if (!mcq) {
      return res.status(404).json({ error: 'MCQ not found' });
    }
    res.json(mcq);
  });
});

app.listen(PORT, () => {
  console.log(`MCQ API running at http://localhost:${PORT}`);
});