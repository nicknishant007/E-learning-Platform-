import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // from .env
});

export async function askOpenAI(question) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", 
      messages: [
        { role: "system", content: "You are a helpful AI tutor for an e-learning platform." },
        { role: "user", content: question },
      ],
    });

    return response.choices[0].message.content;
  } catch (err) {
    console.error("OpenAI API Error:", err);
    return "Sorry, something went wrong with the AI.";
  }
}
