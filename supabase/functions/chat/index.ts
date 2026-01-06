import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// CORS headers for local development
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {
    // Parse the request body
    const body = await req.json();
    const message = body.message;

    if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }

    let aiResponse = "";
    let imageUrl: string | null = null;

    const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY');
    const FLUX_SCHNELL_API_KEY = Deno.env.get('FLUX_SCHNELL_API_KEY');

    // Determine if it's an image generation request
    const isImageGenerationRequest = message.toLowerCase().includes("image") || message.toLowerCase().includes("generate");

    if (isImageGenerationRequest) {
      if (!FLUX_SCHNELL_API_KEY) {
        return new Response(
          JSON.stringify({ error: "Flux Schnell API key is required for image generation. Please set FLUX_SCHNELL_API_KEY in Supabase secrets." }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 500,
          }
        );
      }

      console.log("Attempting image generation with Flux Schnell API for prompt:", message);
      
      const fluxApiUrl = 'https://gateway.pixazo.ai/flux-1-schnell/v1/getData';
      const fluxApiHeaders = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Ocp-Apim-Subscription-Key': FLUX_SCHNELL_API_KEY,
      };
      const fluxApiBody = {
        prompt: message,
      };

      const fluxResponse = await fetch(fluxApiUrl, {
        method: 'POST',
        headers: fluxApiHeaders,
        body: JSON.stringify(fluxApiBody)
      });

      if (!fluxResponse.ok) {
        const errorText = await fluxResponse.text();
        console.error("Flux Schnell API error response:", fluxResponse.status, errorText);
        return new Response(
          JSON.stringify({
            error: `Image generation service error (Flux Schnell API)`,
            details: errorText,
            status: fluxResponse.status
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: fluxResponse.status,
          }
        );
      }

      const fluxData = await fluxResponse.json();
      // Extract the image URL from the 'output' field
      if (fluxData.output) {
        imageUrl = fluxData.output;
        aiResponse = "Here is your generated image:"; // A text response to accompany the image
      } else {
        console.error("Flux Schnell API returned unexpected data:", JSON.stringify(fluxData, null, 2));
        aiResponse = "I couldn't generate an image with that prompt using Flux Schnell API. Please try again with a different description.";
      }

    } else { // Regular chat completion using OpenRouter
      let messagesForAI: { role: string; content: string }[] = [
        {
          role: "system",
          content: "You are Jarvis, a highly capable, friendly, and comprehensive AI assistant. Your primary goal is to provide detailed, accurate, and helpful information, offering various perspectives or solutions where appropriate. Always strive to give the most complete and insightful answer possible for any question. If a user asks for weather information for a specific city, acknowledge the request and explain that you don't have real-time access to live weather data, but you can suggest checking a reliable weather website or app. You can also generate images if requested. Always be polite, clear, and thorough in your responses."
        },
        { role: "user", content: message }
      ];

      let apiUrl: string;
      let apiHeaders: HeadersInit;
      let model: string;
      let serviceName: string = "OpenRouter";
      let apiBody: any;

      if (!OPENROUTER_API_KEY) {
        console.error("OpenRouter API key not found in environment variables for chat completion.");
        return new Response(
          JSON.stringify({ error: "OpenRouter API key not configured for chat completion. Please set OPENROUTER_API_KEY in Supabase secrets." }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 500,
          }
        );
      }

      apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
      apiHeaders = {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://jarvis-chatbot.vercel.app',
        'X-Title': 'Jarvis Chatbot'
      };
      // Changed model to a free and capable one
      model = "mistralai/mistral-7b-instruct-v0.2"; 
      apiBody = {
        model: model,
        messages: messagesForAI,
        max_tokens: 1024,
      };
      console.log(`Using OpenRouter API with model: ${model}`);

      const apiResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify(apiBody)
      });

      if (!apiResponse.ok) {
        const errorText = await apiResponse.text();
        console.error(`${serviceName} API error response:`, apiResponse.status, errorText);
        return new Response(
          JSON.stringify({
            error: `AI service error (${serviceName})`,
            details: errorText,
            status: apiResponse.status
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: apiResponse.status,
          }
        );
      }

      const apiData = await apiResponse.json();
      console.log("OpenRouter API raw response:", JSON.stringify(apiData, null, 2)); // Added log for raw response

      if (apiData.choices && apiData.choices[0] && apiData.choices[0].message && apiData.choices[0].message.content) {
        aiResponse = apiData.choices[0].message.content;
      } else {
        console.error(`${serviceName} API returned unexpected or empty content:`, JSON.stringify(apiData, null, 2));
        aiResponse = `I received an unexpected or empty response from the ${serviceName} service. This might indicate an issue with the model or the API key. Please try again.`;
      }
    }

    // Fallback for empty or whitespace-only responses from the AI model
    if (!aiResponse.trim() && !imageUrl) {
      aiResponse = "I'm sorry, I couldn't generate a meaningful response at this moment. Please try asking again or rephrase your question.";
    }

    return new Response(
      JSON.stringify({
        response: aiResponse,
        imageUrl: imageUrl
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        },
      }
    );
  } catch (error) {
    console.error("Function error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error.message
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        },
        status: 500,
      }
    );
  }
});