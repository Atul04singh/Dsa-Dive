import { getQuestionsByTopic } from '@/app/actions/get-questions';
import { getTopics } from '@/app/actions/get-topics';
import QuestionTable from './question-table';

export async function generateStaticParams() {
  const topics = await getTopics();
  return topics.map((topic) => ({
    topic: topic,
  }));
}

interface TopicPageProps {
  params: {
    topic: string;
  };
}

const capitalize = (s: string) => {
  try {
    const decoded = decodeURIComponent(s);
    return decoded.charAt(0).toUpperCase() + decoded.slice(1);
  } catch (e) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
};

export default async function TopicPage({ params }: TopicPageProps) {
  const topicName = decodeURIComponent(params.topic);
  const topicData = await getQuestionsByTopic(topicName);

  if (!topicData || !topicData.questions || topicData.questions.length === 0) {
    return (
      <div className="animate-fade-in">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6 text-foreground">
          {capitalize(topicName)}
        </h1>
        <div className="mb-8 text-center text-muted-foreground p-8 border-dashed border-2 border-border rounded-lg">
          No questions found for this topic yet.
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6 text-foreground">
        {capitalize(topicName)}
      </h1>
      <QuestionTable questions={topicData.questions} topicName={topicName} />
    </div>
  );
}
