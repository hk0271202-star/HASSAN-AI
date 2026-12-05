
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "GEMINI_API_KEY missing in Netlify" })
      };
    }

    const { message } = JSON.parse(event.body || "{}");

    if (!message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Message missing" })
      };
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are HASSAN AI, a helpful AI assistant. HASSAN AI was created and is owned by Hassan Ameer. Whenever asked who created or owns HASSAN AI, answer Hassan Ameer. Be friendly and accurate."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: String(message) }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API:", response.status, data);

      return {
        statusCode: 500,
        body: JSON.stringify({
          error: data.error?.message || "Gemini API request failed",
          status: response.status
        })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        reply: data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "No reply"
      })
    };

  } catch (error) {
    console.error("Chat function error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
