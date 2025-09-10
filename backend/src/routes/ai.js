import express from "express";
import { protect } from "../middleware/auth.js";
import { askOpenAI } from "../services/openaiService.js";

const router = express.Router();

// All AI routes require authentication
router.use(protect);

/**
 * @desc   Chat with AI tutor
 * @route  POST /api/ai/chat
 * @access Private
 */
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    const response = await askOpenAI(message);

    res.status(200).json({
      success: true,
      message: "AI chat successful",
      data: { response },
    });
  } catch (err) {
    console.error("AI Chat Error:", err);
    res.status(500).json({ success: false, error: "AI chat failed" });
  }
});

/**
 * @desc   Generate quiz questions
 * @route  POST /api/ai/generate-quiz
 * @access Private
 */
router.post("/generate-quiz", async (req, res) => {
  try {
    const { topic, count = 5 } = req.body;

    if (!topic) {
      return res.status(400).json({ success: false, error: "Topic is required" });
    }

    const prompt = `Generate ${count} multiple-choice quiz questions on the topic "${topic}". 
    Format as JSON like this:
    [
      {
        "question": "What is 2+2?",
        "options": ["2", "3", "4", "5"],
        "answer": "4"
      }
    ]`;

    const response = await askOpenAI(prompt);

    // Try parsing JSON response from OpenAI
    let quiz;
    try {
      quiz = JSON.parse(response);
    } catch {
      quiz = [{ error: "Could not parse quiz response", raw: response }];
    }

    res.status(200).json({
      success: true,
      message: "Quiz generated successfully",
      data: quiz,
    });
  } catch (err) {
    console.error("AI Quiz Error:", err);
    res.status(500).json({ success: false, error: "Quiz generation failed" });
  }
});

/**
 * @desc   Get personalized recommendations
 * @route  GET /api/ai/recommendations
 * @access Private
 */
router.get("/recommendations", async (req, res) => {
  try {
    const user = req.user; // from auth middleware
    const prompt = `Suggest 3 personalized learning recommendations for a student with interests: ${user.interests || "general learning"}.`;

    const response = await askOpenAI(prompt);

    res.status(200).json({
      success: true,
      message: "Recommendations generated successfully",
      data: response,
    });
  } catch (err) {
    console.error("AI Recommendations Error:", err);
    res.status(500).json({ success: false, error: "Recommendations failed" });
  }
});

export default router;
//Since i am exporting the default i can use what ever variable name i want//

