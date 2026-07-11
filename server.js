const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8080;
const DATA_FILE = path.join(__dirname, 'data', 'votes.json');

app.use(express.json());
app.use(express.static(__dirname));

function readVotes() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const initial = { votes: {} };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { votes: {} };
  }
}

function writeVotes(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data));
}

app.get('/api/votes', (req, res) => {
  const data = readVotes();
  res.json(data.votes);
});

app.post('/api/vote', (req, res) => {
  const { playerId, action } = req.body;
  if (!playerId || !['like', 'unlike'].includes(action)) {
    return res.status(400).json({ error: 'invalid request' });
  }
  const data = readVotes();
  if (!data.votes[playerId]) data.votes[playerId] = 0;
  if (action === 'like') {
    data.votes[playerId] += 1;
  } else {
    data.votes[playerId] = Math.max(0, data.votes[playerId] - 1);
  }
  writeVotes(data);
  res.json({ success: true, votes: data.votes[playerId] });
});

app.listen(PORT, () => {
  console.log('Server running at http://localhost:' + PORT);
});
