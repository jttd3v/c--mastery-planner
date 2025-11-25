
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // IMPORTANT: The API key is injected via environment variables.
    // Do not hardcode or expose it in the client-side code.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY environment variable not set.');
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateLearningPlan(curriculum: string): Promise<string> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert C#/.NET mentor and curriculum designer.
      Based on the following curriculum outline, create a detailed, structured learning plan for a beginner aiming for mastery.

      The plan should be broken down into distinct phases (e.g., Phase 1: Foundations, Phase 2: Web Application Development, etc.).
      For each phase:
      1. Give the phase a clear title and a brief overview of its goals.
      2. List the specific topics from the curriculum to be covered in that phase.
      3. For each topic, provide a short description of what the learner should focus on.
      4. Suggest a mini-project or a set of practical exercises that would solidify the concepts learned in that phase.
      5. Provide an estimated timeline for completing the phase (e.g., "Weeks 1-4").

      Format the entire output as clear, readable text. Use headings and lists to structure the information.

      Here is the curriculum outline:
      ${curriculum}
    `;

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error('Error generating learning plan:', error);
      throw new Error('Failed to generate learning plan. Please check the console for more details.');
    }
  }
}
