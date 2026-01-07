
"use server";

import fs from "fs/promises";
import path from "path";
import { type Topic, type Question } from "@/contexts/dsa-context";

const dataPath = path.join(process.cwd(), "data", "dsa");

interface TopicFileStructure {
  [topicName: string]: {
    Easy: Question[];
    Medium: Question[];
    Hard: Question[];
  };
}

export async function saveTopics(stagedTopics: Topic[]): Promise<void> {
  await fs.mkdir(dataPath, { recursive: true });

  for (const topic of stagedTopics) {
    const fileName = `${topic.name}.json`;
    const filePath = path.join(dataPath, fileName);

    let existingData: TopicFileStructure = {
      [topic.name]: { Easy: [], Medium: [], Hard: [] },
    };

    try {
      const fileContent = await fs.readFile(filePath, "utf-8");
      existingData = JSON.parse(fileContent);
    } catch (error) {
      // File doesn't exist or is invalid, we'll create a new one.
    }

    const topicKey = Object.keys(existingData)[0] || topic.name;
    if (!existingData[topicKey]) {
      existingData[topicKey] = { Easy: [], Medium: [], Hard: [] };
    }
    
    const difficultyMap = {
      Easy: new Map(existingData[topicKey].Easy.map((q) => [q.id || q.title, q])),
      Medium: new Map(existingData[topicKey].Medium.map((q) => [q.id || q.title, q])),
      Hard: new Map(existingData[topicKey].Hard.map((q) => [q.id || q.title, q])),
    };

    for (const question of topic.questions) {
      const key = question.id || question.title;
      if (!difficultyMap[question.difficulty].has(key)) {
        difficultyMap[question.difficulty].set(key, question);
      }
    }
    
    const updatedTopicData = {
      [topicKey]: {
        Easy: Array.from(difficultyMap.Easy.values()),
        Medium: Array.from(difficultyMap.Medium.values()),
        Hard: Array.from(difficultyMap.Hard.values()),
      },
    };

    await fs.writeFile(filePath, JSON.stringify(updatedTopicData, null, 2));
  }
}
