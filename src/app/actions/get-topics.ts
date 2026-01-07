
"use server";

import fs from 'fs/promises';
import path from 'path';

const dataPath = path.join(process.cwd(), 'data', 'dsa');

const topicOrder = [
  "Array", "Dynamic Programming", "Strings", "Maths", "Greedy", "DFS", "Tree",
  "Hash Table", "Binary Search", "BFS", "Two Pointer", "Stack", "Graph",
  "Linked List", "Heap", "Sliding Window", "Bit Manipulation", "Misc"
];

// Helper to normalize topic names for consistency.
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
  
  // Fallback for any names not explicitly mapped
  return fileName.replace('.json', '');
};


export async function getTopics(): Promise<string[]> {
  try {
    const files = await fs.readdir(dataPath);
    const topicNames = new Set<string>();

    for (const file of files) {
      if (file.endsWith('.json')) {
        const normalized = normalizeTopicName(file);
        topicNames.add(normalized);
      }
    }
      
    const uniqueTopics = Array.from(topicNames);

    return uniqueTopics.sort((a, b) => {
      const indexA = topicOrder.indexOf(a);
      const indexB = topicOrder.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });

  } catch (error) {
    console.error('Error reading topics directory:', error);
    return [];
  }
}
