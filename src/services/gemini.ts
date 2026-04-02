import { FoodLog, MealCategory } from "../types";

export async function recognizeFood(base64Image: string, userApiKey?: string): Promise<Partial<FoodLog>> {
  const prompt = `Analyze the food image provided and return valid JSON with this exact structure:
{
  "meal_name": string,
  "meal_category": "Breakfast|Lunch|Dinner|Snack",
  "ingredients": [{"name": string, "calories": number}],
  "total_calories": number,
  "protein_g": number,
  "carbs_g": number,
  "fat_g": number,
  "health_score": number (1-10),
  "confidence": number (0-1)
}
Be as accurate as possible based on visible portion sizes.`;

  const response = await fetch("/api/ai/analyze-food", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64: base64Image, prompt, userApiKey }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to analyze food");
  }

  const data = await response.json();
  if (!data.choices || data.choices.length === 0) {
    throw new Error("AI returned an empty response. Please check your OpenRouter credits or API key.");
  }
  const result = JSON.parse(data.choices[0].message.content);
  
  return {
    food_name: result.meal_name,
    meal_category: result.meal_category as MealCategory,
    calories: result.total_calories,
    protein_g: result.protein_g,
    carbs_g: result.carbs_g,
    fat_g: result.fat_g,
    health_score: result.health_score,
    ingredients: result.ingredients,
    source: 'camera_ai',
  };
}

export async function getAICoaching(history: any[], query: string, profile: any) {
  const systemInstruction = `You are Cal AI's personal nutrition coach.
User profile:
  Goal: ${profile.goal}
  Daily calorie target: ${profile.daily_calorie_goal} kcal
  Weight: ${profile.weight_kg} kg
  Activity level: ${profile.activity_level}
Provide specific, actionable, friendly advice.
Keep responses concise (under 200 words).
Use bullet points for lists.`;

  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      messages: history.concat({ role: 'user', content: query }), 
      systemInstruction,
      userApiKey: profile.user_api_key
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to get AI coaching");
  }

  const data = await response.json();
  if (!data.choices || data.choices.length === 0) {
    throw new Error("AI returned an empty response. Please check your OpenRouter credits or API key.");
  }
  return data.choices[0].message.content;
}
