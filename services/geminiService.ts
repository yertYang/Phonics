import { GoogleGenAI, Type, Modality } from "@google/genai";
import { QuizQuestion, PhonicsLesson } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Content Generation ---

export const generatePhonicsLesson = async (topic: string, wordCount: number): Promise<PhonicsLesson> => {
  const modelId = "gemini-2.5-flash";

  // Requesting significantly more words to ensure each group in the lesson has ~10 items.
  // Even if the quiz is small (5 questions), the lesson should be rich (e.g. 20-30 words total).
  const targetMin = Math.max(wordCount * 3, 30);

  const prompt = `Create a fun phonics or vocabulary lesson for children about "${topic}".
  
  Return the data in JSON format with:
  1. A title.
  2. A general explanation (simple, 1-2 sentences).
  3. A list of specific letter patterns/combinations (e.g. if topic is Long A, patterns are "ai", "ay", "a_e") OR word groups if it is general vocabulary.
  
  IMPORTANT CONTENT REQUIREMENTS:
  - The lesson must be comprehensive.
  - Provide a TOTAL of at least ${targetMin} distinct example words across all groups combined.
  - For EACH pattern or group, provide a list of at least 8-10 example words.
  
  For each pattern/group:
  - Give a brief explanation.
  - Provide a list of example words that fit the pattern.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            generalExplanation: { type: Type.STRING },
            patterns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  combination: { type: Type.STRING, description: "The letters, e.g. 'ai' or category name" },
                  explanation: { type: Type.STRING, description: "Simple rule or category description" },
                  examples: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["combination", "explanation", "examples"]
              }
            }
          },
          required: ["title", "generalExplanation", "patterns"]
        }
      }
    });

    const text = response.text || "{}";
    const lesson = JSON.parse(text);
    return lesson as PhonicsLesson;

  } catch (error) {
    console.error("Gemini Lesson Gen Error:", error);
    throw new Error("Failed to generate lesson content.");
  }
};

export const analyzeCustomWords = async (words: string[]): Promise<PhonicsLesson> => {
  const modelId = "gemini-2.5-flash";
  const wordListString = words.join(", ");

  const prompt = `I have a list of words: [${wordListString}]. 
  Analyze these words and group them logically for a children's lesson (e.g., by phonics pattern, by topic, or by difficulty).
  
  Return a JSON object acting as a lesson plan:
  1. A fun title for this collection.
  2. A general explanation of what these words have in common.
  3. 'patterns': An array where each item is a group. 'combination' is the group name (e.g. 'Short A' or 'Animals'), 'explanation' explains the group, and 'examples' MUST be the exact words from my list that fit this group. Ensure all input words are used across the groups.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            generalExplanation: { type: Type.STRING },
            patterns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  combination: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  examples: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["combination", "explanation", "examples"]
              }
            }
          },
          required: ["title", "generalExplanation", "patterns"]
        }
      }
    });

    const lesson = JSON.parse(response.text || "{}");
    return lesson as PhonicsLesson;
  } catch (error) {
    console.error("Gemini Custom Analysis Error:", error);
    throw new Error("Failed to analyze custom words.");
  }
};

export const generatePhonicsQuestions = async (topic: string, count: number = 5, customWords?: string[]): Promise<QuizQuestion[]> => {
  const modelId = "gemini-2.5-flash";
  
  let prompt = "";

  if (customWords && customWords.length > 0) {
    // Deduplicate custom words and trim
    const uniqueWords = Array.from(new Set(customWords.map(w => w.trim()).filter(w => w)));
    const wordList = uniqueWords.join(", ");
    
    // If we have fewer words than the requested count, we just use all available words.
    const targetCount = Math.min(count, uniqueWords.length);

    prompt = `I have a specific list of words: [${wordList}].
    Generate exactly ${targetCount} quiz questions using words randomly selected FROM THIS LIST ONLY.
    
    For each selected word:
    1. Provide 3 distractor words (incorrect spelling variations or similar looking words).
    2. Provide a simple sentence with the word replaced by blanks.
    3. Provide a simple, short explanation to help a child learn.`;
  } else {
    // Fallback if no custom words provided
    prompt = `Generate a list of ${count} distinct words suitable for children learning "${topic}". 
    For each word:
    1. Provide 3 distractor words (incorrect spelling variations or similar looking words).
    2. Provide a simple sentence with the word replaced by blanks.
    3. Provide a simple, short explanation of the spelling rule or definition to help a child understand why it is correct or what the word means.
    
    Ensure the words are appropriate for children.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "The correct target word" },
              distractors: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "3 incorrect spelling variations or similar words" 
              },
              sentence: { type: Type.STRING, description: "A simple sentence using the word, replace the word with blanks" },
              explanation: { type: Type.STRING, description: "Short explanation of the spelling rule or definition" }
            },
            required: ["word", "distractors", "sentence", "explanation"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Process data to randomize options
    return rawData.map((item: any, index: number) => {
      const options = [...item.distractors, item.word];
      // Shuffle options
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
      
      return {
        id: index,
        word: item.word,
        distractors: item.distractors,
        options: options,
        correctIndex: options.indexOf(item.word),
        sentence: item.sentence,
        explanation: item.explanation
      };
    });

  } catch (error) {
    console.error("Gemini Content Gen Error:", error);
    throw new Error("Failed to generate quiz content.");
  }
};

// --- Audio Generation (TTS) ---

export const generateWordAudio = async (word: string, audioContext: AudioContext): Promise<AudioBuffer> => {
  const modelId = "gemini-2.5-flash-preview-tts";
  const cleanWord = word.trim();
  
  if (!cleanWord) throw new Error("Word is empty");

  // Retry mechanism for robustness
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: [{ parts: [{ text: cleanWord }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts;
      
      // Check if the model refused or returned text instead of audio
      if (parts && parts[0]?.text && !parts[0]?.inlineData) {
        console.warn(`TTS attempt ${attempt + 1} returned text:`, parts[0].text);
        throw new Error(`Model returned text instead of audio`);
      }

      const base64Audio = parts?.[0]?.inlineData?.data;
      
      if (!base64Audio) {
        throw new Error("No audio data returned in response");
      }

      return await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
    } catch (error) {
      console.error(`Gemini TTS Error (Attempt ${attempt + 1}):`, error);
      lastError = error;
      // Small delay before retry
      await new Promise(r => setTimeout(r, 500));
    }
  }

  throw lastError || new Error("Failed to generate speech after retries.");
};

// --- Audio Helpers ---

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}