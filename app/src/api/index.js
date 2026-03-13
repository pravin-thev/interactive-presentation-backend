const express = require("express");
const { v4: uuidv4 } = require("uuid");
const db = require("../db/db"); 
const router = express.Router();

// Helper function for db queries
// db.get(sql, params, callback)
const queryDB = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// heartbeat function
router.get("/ping", (req, res) => {
  res.status(200).json({ result: "pong" });
}); 

// Create a new presentation
//reads JSON-format for polls
router.post('/presentations', async (req, res) => {
  const { polls } = req.body;

  if (!polls || !Array.isArray(polls) || polls.length === 0) {
    return res.status(400).json({
      error: "'polls' is required and must be a non-empty array",
    });
  }
  // Creates an unique ID
  const presentationId = uuidv4();

  try {
    await queryDB('INSERT INTO presentations (id, current_poll_index) VALUES (?, ?)', [presentationId, 0]);

    // Insert polls
    // Creates a new row in polls and connects it
    for (const poll of polls) {
      const pollId = uuidv4();
      const options = JSON.stringify(poll.options);
      await queryDB(
        'INSERT INTO polls (id, presentation_id, question, options) VALUES (?, ?, ?, ?)',
        [pollId, presentationId, poll.question, options]
      );
    }

    res.status(201).json({ presentation_id: presentationId });
  } catch (err) {
    console.error("Error creating presentation:", err);
    res.status(500).json({ error: "Failed to create presentation" });
  }
});

// Get current poll for a presentation
// /presentations/abc123/pols/current
router.get("/presentations/:id/polls/current", async (req, res) => {
  const { id } = req.params;
  console.log(`Fetching current poll for presentation with ID: ${id}`);

  try {
    const presentation = await queryDB("SELECT * FROM presentations WHERE id = ?", [id]);

    // error if presentation is not found
    if (!presentation) {
      console.error("Presentation not found.");
      return res.status(404).json({ error: "Presentation not found" });
    }

    const { current_poll_index } = presentation;
    console.log(`Current poll index: ${current_poll_index}`);

    // Finds polls connected to presentation
    // Returns only 1 row anf get current
    const poll = await queryDB(
      "SELECT * FROM polls WHERE presentation_id = ? LIMIT 1 OFFSET ?",
      [id, current_poll_index]
    );

    if (!poll) {
      console.error("No active poll found.");
      return res.status(409).json({ error: "No active poll found" });
    }
    // COnvert from JSON to array
    const options = JSON.parse(poll.options);
    res.status(200).json({
      poll_id: poll.id,
      question: poll.question,
      options: options,
    });

    // Internal server error 500
  } catch (err) {
    console.error("Error collecting current poll:", err);
    res.status(500).json({ error: "Failed to collect current poll" });
  }
});

//Update current poll to the next one
router.put("/presentations/:id/polls/current", async (req, res) => {
  const { id } = req.params;

  try {
    // Find presentation with given ID
    const presentation = await queryDB("SELECT * FROM presentations WHERE id = ?", [id]);

    if (!presentation) {
      console.error("Presentation not found.");
      return res.status(404).json({ error: "Presentation not found" });
    }

    let newIndex = presentation.current_poll_index + 1;

    // Check for available polls
    // newIndex > count polls
    const row = await queryDB(
      "SELECT COUNT(*) AS totalPolls FROM polls WHERE presentation_id = ?",
      [id]
    );

    if (row.totalPolls <= newIndex) {
      console.error("No more polls available.");
      return res.status(409).json({ error: "No more polls available" });
    }
    // Save the new poll and update the current index
    await queryDB("UPDATE presentations SET current_poll_index = ? WHERE id = ?", [newIndex, id]);

    const poll = await queryDB(
      "SELECT * FROM polls WHERE presentation_id = ? LIMIT 1 OFFSET ?",
      [id, newIndex]
    );

    if (!poll) {
      console.error("Poll not found.");
      return res.status(409).json({ error: "Poll not found" });
    }

    const options = JSON.parse(poll.options);
    res.status(200).json({
      poll_id: poll.id,
      question: poll.question,
      options: options,
    });
  } catch (err) {
    console.error("Error updating current poll:", err);
    res.status(500).json({ error: "Failed to update current poll" });
  }
});

module.exports = router;
