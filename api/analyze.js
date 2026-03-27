export default async function handler(req, res) {

  // ✅ CORS headers (must be first)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // ✅ Handle preflight request
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // ✅ Allow only POST
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { context, objective, inputText } = req.body;

    const prompt = `
You are a critical strategy reviewer.

Context: ${context}
Objective: ${objective}

Analysis:
${inputText}

Task:
Identify blind spots.

Output:

1. Missing Factors (max 5)
2. Hidden Assumptions (max 3)
3. Potential Biases (max 3)
4. Critical Risks (max 2)

Also rate each point (1–5 impact).

Be specific. Avoid generic points.
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3
      })
    });

    const data = await response.json();

    if (!data.choices) {
      return res.status(500).json({ error: data });
    }

    const result = data.choices[0].message.content.replace(/\\n/g, '\n');

    return res.status(200).json({ result });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
