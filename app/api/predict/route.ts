import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';

function buildInsightPrompt(input: unknown, prediction: unknown) {
  return [
    'You are a highly capable health intelligence assistant.',
    `Patient input data: ${JSON.stringify(input)}`,
    `Model output data: ${JSON.stringify(prediction)}`,
    'Write a 3 sentence paragraph structured exactly like this example:',
    '"Your health profile highlights clear opportunities to improve your metabolic and cardiovascular wellness through proactive lifestyle adjustments. Focusing on consistent sleep and increased daily activity could meaningfully lower your risk indicators and boost your overall energy levels. We recommend reviewing these findings and the suggested follow-up tests with a healthcare professional to develop a safe, personalized strategy for your health journey."',
    'Keep a professional but encouraging tone avoiding alarmist language.',
    'If glucose_context exists in the input, explicitly mention whether glucose was fasting or random and interpret glucose in that context.',
  ].join('\n');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const modelUrl = process.env.KENKO_MODEL_URL;
    if (!modelUrl) {
      return NextResponse.json({ error: 'KENKO_MODEL_URL is not configured.' }, { status: 500 });
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const modelToken = process.env.KENKO_MODEL_TOKEN;
    if (modelToken) {
      headers.Authorization = `Bearer ${modelToken}`;
    }

    let parsedResult: any = null;
    let rawResponse = '';
    try {
      const response = await fetch(modelUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      rawResponse = await response.text();
      if (!response.ok) {
        throw new Error(`Model service error (${response.status}). ${rawResponse || 'No response body.'}`);
      }

      parsedResult = rawResponse ? JSON.parse(rawResponse) : {};
    } catch (err: any) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Failed to call remote model service.';
      return NextResponse.json({ error: message }, { status: 500 });
    }

    if (parsedResult?.error) {
      const message =
        typeof parsedResult.error === 'string'
          ? parsedResult.error
          : 'Remote model returned an error.';
      return NextResponse.json({ error: message }, { status: 500 });
    }

    let geminiInsight = '';
    try {
      const geminiApiKey = process.env.GEMINI_API_KEY;
      const geminiModel = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

      if (geminiApiKey) {
        const ai = new GoogleGenAI({ apiKey: geminiApiKey });
        const aiResp = await ai.models.generateContent({
          model: geminiModel,
          contents: buildInsightPrompt(body, parsedResult),
        });

        geminiInsight = aiResp.text?.trim() ||
          'AI returned an empty insight. Please review the structured metrics.';
      } else {
        geminiInsight =
          'Set GEMINI_API_KEY in .env.local to enable dynamic Gemini insights.';
      }
    } catch (gErr: any) {
      console.error('Gemini Error:', gErr);
      geminiInsight =
        'AI insights are briefly unavailable. Please review the structured metrics.';
    }

    return NextResponse.json({
      ...parsedResult,
      geminiInsight,
      input_snapshot: body,
      generated_at: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Could not parse request payload for inference.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
