import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-requested-with',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 204, headers: corsHeaders });
  }

  try {
    const { resumeText, jdText } = await req.json();

    if (!resumeText || !jdText) {
      return new Response(JSON.stringify({ error: 'Both resumeText and jdText are required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) throw new Error('LOVABLE_API_KEY not set');

    const prompt = `You are an expert HR and skills analysis AI. Analyze the following resume and job description. Extract skills, categorize them, compute similarity scores, and provide recommendations.

RESUME TEXT:
${resumeText.slice(0, 4000)}

JOB DESCRIPTION TEXT:
${jdText.slice(0, 4000)}

Return a JSON object with this EXACT structure (no markdown, no code fences, just pure JSON):
{
  "resumeSkills": [{"name": "skill name", "category": "technical|soft|tools", "confidence": 0.0-1.0}],
  "jdSkills": [{"name": "skill name", "category": "technical|soft|tools", "confidence": 0.0-1.0}],
  "overallMatch": 0-100,
  "skillMatches": [{"resumeSkill": "name or empty", "jdSkill": "name", "similarity": 0.0-1.0, "status": "matched|partial|missing"}],
  "categoryScores": [{"category": "category name", "resumeScore": 0-100, "jdScore": 0-100}],
  "recommendations": [{"skill": "name", "priority": "high|medium|low", "courses": ["course1", "course2"], "description": "what to learn"}],
  "similarityMatrix": [{"resumeSkill": "name", "jdSkill": "name", "score": 0.0-1.0}]
}

Rules:
- Extract ALL skills from both documents (at least 5 each)
- Categories: "technical" for programming/ML/data skills, "soft" for communication/leadership, "tools" for specific frameworks/tools
- For skillMatches: match each JD skill to the best resume skill. Use "matched" if similarity > 0.7, "partial" if 0.3-0.7, "missing" if < 0.3
- For categoryScores: include at least 4 categories like Programming, Machine Learning, Cloud/DevOps, Soft Skills, Data Analysis, etc.
- For recommendations: focus on missing and partial skills, suggest real courses/resources
- For similarityMatrix: compute pairwise similarity for top 8 skills from each document
- Be thorough and realistic with scores`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          { role: 'system', content: 'You are a JSON-only response bot. Return only valid JSON, no markdown.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`AI API error: ${response.status} - ${errText}`);
    }

    const aiData = await response.json();
    let content = aiData.choices?.[0]?.message?.content || '';

    // Strip markdown code fences if present
    content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    const result = JSON.parse(content);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
