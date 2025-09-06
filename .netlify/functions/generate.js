// netlify/functions/generate.js
exports.handler = async (event, context) => {
    // Only allow POST reqyuests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        // Parse the request body
        const { apiKey, prompt, image_input } = JSON.parse(event.body);

        // Validate inputs
        if (!apiKey) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'API key is required' })
            };
        }

        if (!prompt) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Prompt is required' })
            };
        }

        // Prepare the payload for Replicate
        const payload = {
            input: { prompt }
        };

        // Only add image_input if provided
        if (image_input && image_input.length > 0) {
            payload.input.image_input = image_input;
        }

        console.log('Calling Replicate API with payload:', JSON.stringify(payload, null, 2));

        // Call Replicate API using the API key from frontend
        const response = await fetch('https://api.replicate.com/v1/models/google/nano-banana/predictions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'Prefer': 'wait'
            },
            body: JSON.stringify(payload)
        });

        console.log('Replicate API response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Replicate API error:', errorData);
            throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log('Replicate API success, output count:', result.output?.length || 0);

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*', // Allow CORS
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            body: JSON.stringify(result)
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify({ error: error.message })
        };
    }
};