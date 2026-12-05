
exports.handler = async (event) => {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({
        error: "Method not allowed"
      })
    };
  }

  try {
    // Get Gemini API key from Netlify
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "GEMINI_API_KEY missing in Netlify"
        })
      };
    }

    // Read user message
    const { message } = JSON.parse(event.body || "{}");

    if (!message || !String(message).trim()) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: "Message missing"
        })
      };
    }

    // Send request to Gemini
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `
You are HASSAN AI, a smart, friendly and helpful AI assistant.

HASSAN AI was created and is owned by Hassan Ameer.

If anyone asks who created HASSAN AI, who owns HASSAN AI, or who is its founder, clearly answer:
"HASSAN AI was created by Hassan Ameer."

Be helpful, accurate, respectful and conversational.
Reply in the same language as the user.
Do not invent facts.
              `
            }]
          },
          contents: [{
            role: "user",
            parts: [{
              text: String(message)
            }]
          }]
        })
      }
    );

    const data = await response.json();

    // Handle Gemini errors
    if (!response.ok) {
      console.error("Gemini API Error:", response.status, data);

      return {
        statusCode: 500,
        body: JSON.stringify({
          error: data.error?.message || "Gemini API request failed",
          status: response.status
        })
      };
    }

    // Get AI response
    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!reply) {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Gemini returned an empty response"
        })
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        reply: reply
      })
    };

  } catch (error) {
    console.error("HASSAN AI Server Error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message || "Server error"
      })
    };
  }
};
