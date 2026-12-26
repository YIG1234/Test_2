import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import Groq from "groq-sdk";

const app = express();
const port = Number(process.env.PORT || 3000);

const apiKey = process.env.GROQ_API_KEY;
const groq = apiKey ? new Groq({ apiKey }) : null;

const allowedOrigins = (process.env.ALLOWED_ORIGIN || "*")
  .split(",").map(x => x.trim()).filter(Boolean);
app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "Y.I.G AI V4 Backend", provider: "Groq", configured: Boolean(groq) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!groq) return res.status(503).json({ error: "GROQ_API_KEY مش متضاف على السيرفر." });
    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 30) {
      return res.status(400).json({ error: "messages لازم تكون Array من 1 إلى 30 رسالة." });
    }
    const messages = incoming.map(m => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") {
        throw new Error("صيغة الرسائل غير صحيحة.");
      }
      return { role: m.role, content: m.content.slice(0, 12000) };
    });

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: "أنت Y.I.G AI، مساعد ذكي يتحدث العربية بطلاقة. أجب بوضوح وبدقة وباختصار مناسب، واستخدم لغة المستخدم. لا تختلق معلومات، وإذا لم تعرف فقل ذلك." },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 1800
    });
    const reply = completion.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: "النموذج لم يرجع إجابة." });
    res.json({ reply, model: completion.model, provider: "Groq" });
  } catch (error) {
    console.error("Groq request failed:", error.message);
    const status = error.status === 429 ? 429 : 502;
    res.status(status).json({ error: status === 429 ? "وصلت لحد الاستخدام المؤقت في Groq. جرّب بعد شوية." : "حصلت مشكلة في الاتصال بمزود الذكاء الاصطناعي." });
  }
});

app.get("/", (_req, res) => res.send("Y.I.G AI V4 backend is running."));
app.listen(port, "0.0.0.0", () => {
  console.log(`Y.I.G AI backend listening on port ${port}`);
});
