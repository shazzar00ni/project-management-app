
import { GoogleGenAI, Type } from "@google/genai";
import { Priority, Task, Column } from "../types";

// Helper to create a task ID
const generateId = () => Math.random().toString(36).substr(2, 9);

interface GeneratedTask {
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
}

export const generateProjectPlan = async (
  goal: string, 
  currentTasks: Task[],
  projectId: string,
  columns: Column[]
): Promise<Task[]> => {
  
  if (!process.env.API_KEY) {
    console.error("API Key is missing");
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const validStatusNames = columns.map(c => c.title).join(", ");
  const defaultStatus = columns[1]?.title || columns[0]?.title || "Todo";

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
      You are an expert Technical Project Manager. 
      The user wants to plan tasks for the following goal: "${goal}".
      
      Generate a list of concrete, actionable software development tasks.
      The available statuses for tasks are: ${validStatusNames}. By default, new tasks should be in "${defaultStatus}".
      
      Return strictly a JSON array.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Concise task title" },
            description: { type: Type.STRING, description: "Detailed description of what needs to be done" },
            priority: { 
              type: Type.STRING, 
              enum: [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.URGENT],
              description: "Estimated priority level"
            },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Short tags, e.g. 'frontend', 'backend', 'design'"
            }
          },
          required: ["title", "description", "priority", "tags"]
        }
      }
    }
  });

  const rawText = response.text || "[]";
  try {
    const generated: GeneratedTask[] = JSON.parse(rawText);
    
    return generated.map(t => ({
      id: generateId(),
      projectId: projectId,
      title: t.title,
      description: t.description,
      status: defaultStatus,
      priority: t.priority,
      createdAt: Date.now(),
      tags: t.tags,
      subtasks: [],
      attachments: [],
      links: []
    }));
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
};
