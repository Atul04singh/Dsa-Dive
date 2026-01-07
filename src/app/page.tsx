import { getQuestionsByTopic, type Question } from '@/app/actions/get-questions';
import { getTopics } from '@/app/actions/get-topics';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { FolderKanban, Hash, FileCode2, Award, Milestone } from 'lucide-react';
import SolvedStatCards from '@/components/solvedstatcards';

interface TopicStats {
  name: string;
  count: number;
}

const motivationalQuotes = [
  "The journey of a thousand miles begins with a single step.",
  "The only way to do great work is to love what you do.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Believe you can and you're halfway there.",
  "The secret of getting ahead is getting started.",
  "The expert in anything was once a beginner.",
  "Don't watch the clock; do what it does. Keep going.",
  "The harder you work, the luckier you get.",
  "Strive for progress, not perfection.",
  "The future depends on what you do today."
];

async function getDashboardData() {
  const topicNames = await getTopics();

  let allQuestionsData: Question[] = [];
  const topicStatsData: TopicStats[] = [];
  let easy = 0, medium = 0, hard = 0;

  for (const topicName of topicNames) {
    const topicData = await getQuestionsByTopic(topicName);
    if (topicData) {
      const questionsWithTopic = topicData.questions.map(q => ({ ...q, topic: topicName }));
      allQuestionsData.push(...questionsWithTopic);
      topicStatsData.push({ name: topicName, count: topicData.questions.length });
    }
  }

  allQuestionsData.forEach(q => {
    if (q.difficulty === 'Easy') easy++;
    if (q.difficulty === 'Medium') medium++;
    if (q.difficulty === 'Hard') hard++;
  });

  const difficultyCounts = { easy, medium, hard };
  
  return {
    topicNames,
    allQuestions: allQuestionsData,
    topicStats: topicStatsData,
    difficultyCounts
  };
}

export default async function DashboardPage() {
  const { 
    topicNames, 
    allQuestions, 
    topicStats, 
    difficultyCounts 
  } = await getDashboardData();
  
  const totalTopics = topicNames.length;
  const totalQuestions = allQuestions.length;

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Topics</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTopics}</div>
            <p className="text-xs text-muted-foreground">Categorized DSA topics</p>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuestions}</div>
            <p className="text-xs text-muted-foreground">LeetCode problems to solve</p>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">By Difficulty</CardTitle>
             <FileCode2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex items-center justify-around gap-2 pt-1.5">
             <div className="text-center">
                <p className="text-2xl font-bold">{difficultyCounts.easy}</p>
                <Badge variant="outline" className="text-xs font-semibold bg-green-400/10 text-green-400 border-green-400/20">Easy</Badge>
            </div>
            <div className="text-center">
                <p className="text-2xl font-bold">{difficultyCounts.medium}</p>
                <Badge variant="outline" className="text-xs font-semibold bg-yellow-400/10 text-yellow-400 border-yellow-400/20">Medium</Badge>
            </div>
             <div className="text-center">
                <p className="text-2xl font-bold">{difficultyCounts.hard}</p>
                <Badge variant="outline" className="text-xs font-semibold bg-red-400/10 text-red-400 border-red-400/20">Hard</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <SolvedStatCards allQuestions={allQuestions} />
      
      <Card className="border-border/60 overflow-hidden">
        <CardHeader>
          <CardTitle>Your DSA Roadmap</CardTitle>
          <CardContent className="p-0 pt-6">
            <div className="relative flex w-full flex-col items-center justify-center p-4">
              {/* SVG Road */}
              <svg width="100%" height="2200" viewBox="0 0 400 2200" className="absolute top-0 left-0 z-0">
                <path
                  d="M 200 0 C 200 100, 350 150, 200 250 C 50 350, 200 400, 200 500 C 200 600, 50 650, 200 750 C 350 850, 200 900, 200 1000 C 200 1100, 50 1150, 200 1250 C 350 1350, 200 1400, 200 1500 C 200 1600, 50 1650, 200 1750 C 350 1850, 200 1900, 200 2000 C 200 2100, 350 2150, 200 2200"
                  stroke="hsl(var(--border))"
                  strokeWidth="30"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M 200 0 C 200 100, 350 150, 200 250 C 50 350, 200 400, 200 500 C 200 600, 50 650, 200 750 C 350 850, 200 900, 200 1000 C 200 1100, 50 1150, 200 1250 C 350 1350, 200 1400, 200 1500 C 200 1600, 50 1650, 200 1750 C 350 1850, 200 1900, 200 2000 C 200 2100, 350 2150, 200 2200"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1"
                  fill="none"
                  strokeDasharray="10 15"
                  strokeLinecap="round"
                />
              </svg>
    
              {/* Topic Stops */}
              <div className="relative z-10 w-full max-w-sm space-y-8">
                {topicStats.map((topic, index) => {
                  const isOffset = index % 2 !== 0;
                  const quoteIndex = index % motivationalQuotes.length;
                  return (
                    <div key={topic.name} className="flex items-start">
                      {isOffset && (
                        <div className="w-1/3 pr-4 pt-8 text-right">
                           <p className="text-xs italic text-muted-foreground/80">
                             "{motivationalQuotes[quoteIndex]}"
                           </p>
                        </div>
                      )}
                      <div className="w-2/3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 border-2 border-primary/50 text-primary">
                            <Milestone className="h-5 w-5" />
                          </div>
                          <Link href={`/topics/${topic.name}`} className="group block w-full">
                            <div className="rounded-lg border-2 border-border bg-card p-3 shadow-md transition-all group-hover:-translate-y-1 group-hover:border-primary/80 group-hover:shadow-lg">
                              <p className="font-bold text-foreground">{topic.name}</p>
                              <p className="text-sm text-muted-foreground">{topic.count} questions</p>
                            </div>
                          </Link>
                        </div>
                      </div>
                      {!isOffset && (
                         <div className="w-1/3 pl-4 pt-8 text-left">
                           <p className="text-xs italic text-muted-foreground/80">
                             "{motivationalQuotes[quoteIndex]}"
                           </p>
                        </div>
                      )}
                    </div>
                  );
                })}
                 <div className="flex justify-center items-center gap-3 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500/20 text-yellow-400">
                        <Award className="h-5 w-5" />
                    </div>
                    <p className="font-bold text-lg text-foreground">DSA Pro Certified</p>
                </div>
              </div>
            </div>
          </CardContent>
        </CardHeader>
      </Card>
    </div>
  );
}
