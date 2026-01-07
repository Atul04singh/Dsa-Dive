import { getQuestionsByTopic } from '@/lib/dsa';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { topic: string } }
) {
  const topicData = await getQuestionsByTopic(params.topic);
  
  if (!topicData) {
    return new NextResponse(JSON.stringify({ message: `Topic "${params.topic}" not found.` }), { 
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  
  return NextResponse.json(topicData);
}
