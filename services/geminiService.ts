
import { GoogleGenAI, Modality } from "@google/genai";

console.log('🔑 [Gemini Service] Checking API key...');
console.log('🔑 [Gemini Service] API_KEY exists:', !!process.env.API_KEY);
console.log('🔑 [Gemini Service] API_KEY length:', process.env.API_KEY?.length);
console.log('🔑 [Gemini Service] API_KEY first 10 chars:', process.env.API_KEY?.substring(0, 10));

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generatePodcastScript(paperContent: string): Promise<string> {
  console.log('🤖 [Gemini Script] Starting script generation...');
  console.log('📝 [Gemini Script] Input content length:', paperContent.length);
  console.log('📝 [Gemini Script] First 300 chars of input:', paperContent.substring(0, 300));
  
  const prompt = `
    You are a science communicator creating a podcast episode. Transform the following research paper into an engaging, accessible spoken-word script for text-to-speech narration.
    
    IMPORTANT RULES:
    - Write ONLY the spoken words - no stage directions, sound effects, or music cues
    - Do NOT include placeholders like [Your Name] or [Host Name] - just start speaking
    - Do NOT include formatting like (Intro Music), *laughs*, or any parenthetical notes
    - Write as if you are directly speaking to the listener
    - Keep it conversational and enthusiastic
    - Explain jargon simply when needed
    - Structure: catchy opening, main explanation of the research, key findings, and impact/conclusion
    - Length: 500-700 words
    - Start immediately with your opening line - no meta-commentary
    
    Here is the research paper content:

    ---
    ${paperContent}
    ---
    
    Generate the script now (spoken words only, ready for text-to-speech):
  `;

  try {
    console.log('⏳ [Gemini Script] Calling Gemini API with model: gemini-2.0-flash');
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    console.log('✅ [Gemini Script] API call successful!');
    console.log('📄 [Gemini Script] Response received, length:', response.text.length);
    console.log('📄 [Gemini Script] First 200 chars:', response.text.substring(0, 200));
    return response.text;
  } catch (error) {
    console.error("❌ [Gemini Script] Error generating podcast script:", error);
    console.error("❌ [Gemini Script] Error details:", JSON.stringify(error, null, 2));
    throw new Error("Failed to generate podcast script from the document.");
  }
}

export async function generateSpeech(script: string): Promise<string> {
  console.log('🎙️ [Gemini TTS] Starting audio generation...');
  console.log('📝 [Gemini TTS] Script length:', script.length);
  console.log('📝 [Gemini TTS] First 200 chars of script:', script.substring(0, 200));
  
  try {
    console.log('⏳ [Gemini TTS] Calling Gemini API with model: gemini-2.5-flash-preview-tts');
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: script }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    console.log('✅ [Gemini TTS] API call successful!');
    console.log('🔍 [Gemini TTS] Response structure:', {
      hasCandidates: !!response.candidates,
      candidatesLength: response.candidates?.length,
      hasContent: !!response.candidates?.[0]?.content,
      partsLength: response.candidates?.[0]?.content?.parts?.length
    });

    const audioPart = response.candidates?.[0]?.content?.parts?.[0];
    if (audioPart && audioPart.inlineData) {
      console.log('✅ [Gemini TTS] Audio data found!');
      console.log('📊 [Gemini TTS] Audio data length:', audioPart.inlineData.data.length);
      return audioPart.inlineData.data;
    } else {
      console.error('❌ [Gemini TTS] Audio data not found in response');
      console.error('❌ [Gemini TTS] Audio part:', audioPart);
      throw new Error("Audio data not found in the response.");
    }
  } catch (error) {
    console.error("❌ [Gemini TTS] Error generating speech:", error);
    console.error("❌ [Gemini TTS] Error details:", JSON.stringify(error, null, 2));
    throw new Error("Failed to generate audio for the podcast.");
  }
}
