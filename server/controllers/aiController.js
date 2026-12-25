import openai, { isAIConfigured } from "../services/aiService.js";

const MODEL = () => process.env.OPENAI_MODEL || "gpt-4.1-mini";

const stripCodeFence = (text) =>
  String(text || "")
    .trim()
    .replace(/^```(?:json|jsx|js|javascript|tsx|ts)?\s*/i, "")
    .replace(/```$/i, "")
    .trim();

const parseGeneratedComponent = (raw) => {
  const cleaned = stripCodeFence(raw);
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object") {
      return {
        name: typeof parsed.name === "string" && parsed.name.trim()
          ? parsed.name.trim()
          : "GeneratedComponent",
        code: typeof parsed.code === "string" ? parsed.code : "",
        props: Array.isArray(parsed.props) ? parsed.props : [],
      };
    }
  } catch {
    // Model may have returned raw JSX instead of JSON.
  }

  const nameMatch = cleaned.match(/(?:export\s+default\s+function|function|const)\s+([A-Z][A-Za-z0-9_]*)/);
  return {
    name: nameMatch?.[1] || "GeneratedComponent",
    code: cleaned,
    props: [],
  };
};

const handleError = (res, error) => {
  const status = error.statusCode || error.status || 500;
  res.status(status).json({
    success: false,
    message: error.message || "AI request failed",
  });
};

export const generateComponent = async (req, res) => {
  try {
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: "AI is not configured on this server. Set OPENAI_API_KEY in server/.env.",
      });
    }

    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    const response = await openai.chat.completions.create({
      model: MODEL(),
      messages: [
        {
          role: "system",
          content: `You are a senior React engineer for DropUI.
Generate a production-ready, self-contained React function component styled with Tailwind CSS.
Use functional React hooks only and do not import local files.
Return ONLY valid JSON with this exact shape (no markdown fences, no commentary):
{"name":"PascalCaseComponentName","code":"export default function Name() { ... }","props":[{"name":"label","label":"Label","type":"text","defaultValue":"Hello"}]}`,
        },
        { role: "user", content: prompt.trim() },
      ],
      temperature: 0.4,
    });

    const raw = response.choices?.[0]?.message?.content || "";
    const component = parseGeneratedComponent(raw);

    if (!component.code) {
      return res.status(502).json({
        success: false,
        message: "The AI response did not contain component code. Please try again.",
        data: raw,
      });
    }

    res.json({
      success: true,
      data: raw,
      component,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const improveComponent = async (req, res) => {
  try {
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: "AI is not configured on this server. Set OPENAI_API_KEY in server/.env.",
      });
    }

    const { code, instruction } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, message: "Component code is required" });
    }

    const response = await openai.chat.completions.create({
      model: MODEL(),
      messages: [
        {
          role: "system",
          content:
            "Improve the provided React component. Return only the updated JSX/TSX code with no markdown fences or explanation.",
        },
        {
          role: "user",
          content: `Instruction:\n${instruction || "Improve quality, accessibility, and styling."}\n\nComponent:\n${code}`,
        },
      ],
      temperature: 0.3,
    });

    const raw = response.choices?.[0]?.message?.content || "";
    res.json({ success: true, code: stripCodeFence(raw), data: raw });
  } catch (error) {
    handleError(res, error);
  }
};

export const generateDocs = async (req, res) => {
  try {
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: "AI is not configured on this server. Set OPENAI_API_KEY in server/.env.",
      });
    }

    const { componentName, code } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, message: "Component code is required" });
    }

    const response = await openai.chat.completions.create({
      model: MODEL(),
      messages: [
        {
          role: "system",
          content: "Generate concise markdown documentation for a React component.",
        },
        {
          role: "user",
          content: `Component: ${componentName || "Component"}\n\nCode:\n${code}`,
        },
      ],
      temperature: 0.3,
    });

    const docs = response.choices?.[0]?.message?.content || "";
    res.json({ success: true, docs });
  } catch (error) {
    handleError(res, error);
  }
};
