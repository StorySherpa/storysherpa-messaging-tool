// StorySherpa.ai — Claude API Proxy
// Netlify Serverless Function
//
// This function receives requests from your Weebly messaging tool,
// adds your API key securely, and forwards the request to Claude.
// Your API key never touches the visitor's browser.

exports.handler = async function (event) {

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  // Your API key lives here in Netlify's environment — never in the browser
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'API key not configured' })
    };
  }

  try {
    // Parse the request body sent by the Weebly tool
    const body = JSON.parse(event.body);

    // Forward the request to Claude
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: body.system,
        messages: body.messages
      })
    });

    const data = await response.json();

    // Return Claude's response to the Weebly tool
    return {
      statusCode: response.status,
      headers: {
        'Content-Type': 'application/json',
        // Allow your Weebly site to call this function
        // Replace with your actual Weebly domain before deploying
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: JSON.stringify(data)
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Proxy error: ' + err.message })
    };
  }
};
