
import { getQuestionsByTopic } from '@/app/actions/get-questions';
import { getTopics } from '@/app/actions/get-topics';
import { notFound } from 'next/navigation';
import LectureDetails from './lecture-details';
import { type Question } from '@/contexts/dsa-context';

export async function generateStaticParams() {
  const topics = await getTopics();
  const allParams: { topic: string; questionId: string }[] = [];

  for (const topicName of topics) {
    const topicData = await getQuestionsByTopic(topicName);
    if (topicData) {
      for (const question of topicData.questions) {
        if (question.id) {
          allParams.push({
            topic: topicName,
            questionId: question.id,
          });
        }
      }
    }
  }

  return allParams;
}

interface LecturePageProps {
    params: {
        topic: string;
        questionId: string;
    }
}

async function getQuestion(topic: string, questionId: string): Promise<Question | null> {
    try {
        const topicData = await getQuestionsByTopic(topic);
        const foundQuestion =
          topicData?.questions.find((q) => q.id === questionId) || null;
        return foundQuestion;
    } catch (error) {
        console.error("Failed to fetch question for lecture:", error);
        return null;
    }
}


export default async function LecturePage({ params }: LecturePageProps) {
    const topicName = decodeURIComponent(params.topic);
    const question = await getQuestion(topicName, params.questionId);

    if (!question) {
        notFound();
    }

    return <LectureDetails question={question} topicName={topicName} />
}
