
import fs from 'fs/promises';
import path from 'path';

export interface Question {
  id?: string;
  title: string;
  url: string;
  link?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface TopicData {
  questions: Question[];
}

const dataPath = path.join(process.cwd(), 'data', 'dsa');

const topicOrder = [
  "Array", "Dynamic Programming", "Strings", "Maths", "Greedy", "DFS", "Tree",
  "Hash Table", "Binary Search", "BFS", "Two Pointer", "Stack", "Graph",
  "Linked List", "Heap", "Sliding Window", "Bit Manipulation", "Misc"
];

// Helper to capitalize topic names for consistency.
const capitalize = (s: string) => {
  const lower = s.toLowerCase().replace(/\s/g, '');
  if (lower === 'bfs') return 'BFS';
  if (lower === 'dfs') return 'DFS';
  if (lower.includes('array')) return 'Array';
  if (lower.includes('dynamicpro')) return 'Dynamic Programming';
  if (lower.includes('string')) return 'Strings';
  if (lower.includes('math')) return 'Maths';
  if (lower.includes('greddy')) return 'Greedy'; // Typo correction
  if (lower.includes('tree')) return 'Tree';
  if (lower.includes('hash')) return 'Hash Table';
  if (lower.includes('binarysearch')) return 'Binary Search';
  if (lower.includes('twopointer')) return 'Two Pointer';
  if (lower.includes('stack')) return 'Stack';
  if (lower.includes('graph')) return 'Graph';
  if (lower.includes('linkedlist')) return 'Linked List';
  if (lower.includes('heap')) return 'Heap';
  if (lower.includes('slidingwindow')) return 'Sliding Window';
  if (lower.includes('bit')) return 'Bit Manipulation';
  if (lower.includes('misc')) return 'Misc';

  return s.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};


export async function getTopics(): Promise<string[]> {
  try {
    const files = await fs.readdir(dataPath);
    const topics = files
      .filter(file => file.endsWith('.json'))
      .map(file => capitalize(file.replace('.json', '')));
      
    // Sort topics according to the predefined order
    const sortedTopics = [...new Set(topics)].sort((a, b) => {
      const indexA = topicOrder.indexOf(a);
      const indexB = topicOrder.indexOf(b);
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });

    return sortedTopics;

  } catch (error) {
    console.error('Error reading topics directory. Make sure the `data/dsa` directory exists with JSON files.', error);
    return [];
  }
}

export async function getQuestionsByTopic(topic: string): Promise<TopicData | null> {
  try {
    // Find the corresponding filename, which might be lowercase or have different casing
    const files = await fs.readdir(dataPath);
    const normalizedTopic = capitalize(topic);
    const fileName = files.find(file => capitalize(file.replace('.json', '')) === normalizedTopic);

    if (!fileName) {
      // If no file exists, return an empty array of questions.
      // This is expected for new topics that haven't had a file saved yet.
      return { questions: [] };
    }

    const filePath = path.join(dataPath, fileName);
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const data = JSON.parse(fileContent);
    
    const topicKey = Object.keys(data)[0];
    const topicData = data[topicKey];

    if (!topicData) return { questions: [] };

    const questions: Question[] = [];
    for (const difficulty of ['Easy', 'Medium', 'Hard']) {
      if (topicData[difficulty]) {
        questions.push(...topicData[difficulty].map((q: any) => ({
          ...q,
          url: q.link || q.url,
          difficulty: difficulty as 'Easy' | 'Medium' | 'Hard'
        })));
      }
    }
    
    return { questions };
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      // File doesn't exist, which is fine. Return empty questions.
      return { questions: [] };
    }
    console.error(`Error reading questions for topic "${topic}":`, error);
    return null;
  }
}
