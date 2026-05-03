const express = require("express");
const cors = require("cors");
require("dotenv").config();
const Groq = require("groq-sdk");

const app = express();
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors());
app.use(express.json());

app.post("/api/get-help", async (req, res) => {
  const { problem } = req.body;
  try {
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{
        role: "user",
        content: `You are an emergency assistant.
The user has this problem: "${problem}".
Give exactly 4 clear short actionable steps.
Reply ONLY with a JSON array of 4 strings. No extra text.
Example: ["Do this", "Then this", "Now this", "Finally this"]`
      }]
    });
    const steps = JSON.parse(response.choices[0].message.content.trim());
    res.json({ steps });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(5000, () => {
  console.log("✅ Backend running!");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});