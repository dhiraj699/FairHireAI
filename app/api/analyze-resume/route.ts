import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { resumeText, jobDescription, candidateId } = await request.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an unbiased AI recruiter evaluating a candidate based purely on merit and technical skills.

IMPORTANT CONSTRAINTS:
- Only evaluate based on technical merit, skills, and experience relevance
- Ignore all personal characteristics (name, age, location, background, etc.)
- Focus on: relevant skills, experience duration, project complexity, and job match
- Be objective and fair in your assessment

CANDIDATE RESUME (ANONYMIZED):
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Please provide:
1. A merit score from 0-100 based ONLY on technical fit and relevant experience
2. Key relevant skills matching the job
3. Experience gaps or concerns
4. Strengths of this candidate for the role

Format your response as JSON:
{
  "score": <0-100>,
  "relevantSkills": [<skills matching the job>],
  "strengths": "<key strengths>",
  "concerns": "<any skill gaps or concerns>",
  "reasoning": "<brief explanation of the score>"
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    const analysis = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      candidateId,
      score: Math.max(0, Math.min(100, analysis.score || 0)),
      relevantSkills: analysis.relevantSkills || [],
      strengths: analysis.strengths || '',
      concerns: analysis.concerns || '',
      reasoning: analysis.reasoning || '',
      analyzedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Resume analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze resume' },
      { status: 500 }
    );
  }
}
