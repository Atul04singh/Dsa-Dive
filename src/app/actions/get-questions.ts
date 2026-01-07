
"use server";

import fs from 'fs/promises';
import path from 'path';

export interface Question {
  id: string;
  title: string;
  url: string;
  link?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic?: string;
  details?: {
    description: string | null;
    examples: any | null;
    constraints: any | null;
    additionalInfo: any | null;
    fetchedAt: any | null;
  }
}

export interface TopicData {
  questions: Question[];
}

const dataPath = path.join(process.cwd(), 'data', 'dsa');

const normalizeTopicName = (fileName: string): string => {
  const name = fileName.replace('.json', '').toLowerCase();
  
  if (name.includes('array')) return 'Array';
  if (name.includes('dynamic')) return 'Dynamic Programming';
  if (name.includes('string')) return 'Strings';
  if (name.includes('math')) return 'Maths';
  if (name.includes('greedy')) return 'Greedy';
  if (name === 'dfs') return 'DFS';
  if (name.includes('tree')) return 'Tree';
  if (name.includes('hash')) return 'Hash Table';
  if (name.includes('binary')) return 'Binary Search';
  if (name === 'bfs') return 'BFS';
  if (name.includes('pointer')) return 'Two Pointer';
  if (name.includes('stack')) return 'Stack';
  if (name.includes('graph')) return 'Graph';
  if (name.includes('linked')) return 'Linked List';
  if (name.includes('heap')) return 'Heap';
  if (name.includes('window')) return 'Sliding Window';
  if (name.includes('bit')) return 'Bit Manipulation';
  if (name.includes('misc')) return 'Misc';

  return fileName.replace('.json', '');
};


export async function getQuestionsByTopic(topic: string): Promise<TopicData | null> {
  try {
    const files = await fs.readdir(dataPath);
    const normalizedTopic = normalizeTopicName(topic);
    
    // Find all files that normalize to the same topic name
    const matchingFiles = files.filter(f => normalizeTopicName(f) === normalizedTopic);

    if (matchingFiles.length === 0) {
      console.warn(`No data file found for topic: ${topic}`);
      return { questions: [] };
    }
    
    let allQuestions: Question[] = [];
    const seenUrls = new Set<string>();

    for (const fileName of matchingFiles) {
        const filePath = path.join(dataPath, fileName);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(fileContent);
        const topicKey = Object.keys(data)[0];

        if (!topicKey || !data[topicKey]) continue;

        const topicData = data[topicKey];

        for (const difficulty of ['Easy', 'Medium', 'Hard']) {
          if (topicData[difficulty]) {
            const difficultyQuestions: Question[] = topicData[difficulty].map((q: any) => ({
              ...q,
              id: q.id || q.url.split('/').filter(Boolean).pop(),
              url: q.link || q.url,
              difficulty: difficulty as 'Easy' | 'Medium' | 'Hard',
              topic: normalizedTopic
            }));

            for(const question of difficultyQuestions) {
                if (!seenUrls.has(question.url)) {
                    allQuestions.push(question);
                    seenUrls.add(question.url);
                }
            }
          }
        }
    }
    
    return { questions: allQuestions };
  } catch (error: any) {
    console.error(`Error reading questions for topic "${topic}":`, error);
    if (error.code === 'ENOENT') {
      return { questions: [] };
    }
    throw new Error(`Could not load questions for ${topic}.`);
  }
}
