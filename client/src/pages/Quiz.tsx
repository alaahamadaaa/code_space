import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuiz, useSubmitQuiz, useLesson } from "@/hooks/use-lessons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Trophy, ArrowLeft, Loader2, CheckCircle2, XCircle } from "lucide-react";

export default function Quiz() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const id = lessonId || "";
  const [, setLocation] = useLocation();
  
  const { data: quiz, isLoading: loadingQuiz } = useQuiz(id);
  const { data: lesson } = useLesson(id);
  const submitMutation = useSubmitQuiz();
  
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number, total: number } | null>(null);

  if (loadingQuiz) return <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>;
  if (!quiz) return <div className="p-20 text-center">Quiz not found for this lesson.</div>;

  const handleSelect = (qIndex: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleSubmit = () => {
    // Ensure all questions answered
    if (Object.keys(answers).length < quiz.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    // Prepare array of answers in order
    const answersArray = quiz.questions.map((_, i) => answers[i]);
    
    submitMutation.mutate(
      { lessonId: id, answers: answersArray },
      {
        onSuccess: (data) => {
          setResult({ score: data.score, total: data.total });
        }
      }
    );
  };

  if (result) {
    const passed = result.score / result.total >= 0.7; // 70% to pass
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-6 border-none shadow-xl">
          <div className="flex justify-center mb-6">
            <div className={`p-4 rounded-full ${passed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
              <Trophy className="h-12 w-12" />
            </div>
          </div>
          <CardTitle className="text-3xl font-display mb-2">Quiz Complete!</CardTitle>
          <p className="text-muted-foreground mb-8">
            You scored <span className="font-bold text-foreground text-xl">{result.score}</span> out of {result.total}.
            {passed ? " Great job!" : " You might want to review the lesson."}
          </p>
          
          <div className="space-y-3">
            <Link href={lesson ? `/courses/${lesson.courseId}` : '/courses'}>
              <Button className="w-full h-12 text-base">Continue Journey</Button>
            </Link>
            {!passed && (
              <Button variant="outline" className="w-full h-12" onClick={() => setResult(null)}>
                Try Again
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link href={lesson ? `/courses/${lesson.courseId}` : '/courses'}>
          <Button variant="ghost" size="sm" className="mb-8 -ml-3 text-muted-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Course
          </Button>
        </Link>
        
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-display font-bold mb-2">Knowledge Check</h1>
          <p className="text-muted-foreground">Test what you learned in the lesson.</p>
        </div>

        <div className="space-y-8">
          {quiz.questions.map((q, qIndex) => (
            <Card key={qIndex} className="border-none shadow-md overflow-hidden">
              <div className="bg-primary/5 px-6 py-4 border-b border-primary/10">
                <span className="text-primary font-bold text-sm uppercase tracking-wider mb-1 block">Question {qIndex + 1} of {quiz.questions.length}</span>
                <h3 className="text-lg font-semibold text-slate-800">{q.questionText}</h3>
              </div>
              <CardContent className="p-6">
                <RadioGroup 
                  value={answers[qIndex]?.toString()} 
                  onValueChange={(val) => handleSelect(qIndex, parseInt(val))}
                  className="space-y-3"
                >
                  {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className="flex items-center space-x-3 border p-4 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                      <RadioGroupItem value={oIndex.toString()} id={`q${qIndex}-o${oIndex}`} className="mt-0.5" />
                      <Label htmlFor={`q${qIndex}-o${oIndex}`} className="flex-1 cursor-pointer font-medium text-slate-700 leading-relaxed">
                        {opt}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 flex justify-end">
          <Button 
            size="lg" 
            className="h-14 px-10 text-lg rounded-full shadow-lg"
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
            Submit Answers
          </Button>
        </div>
      </div>
    </div>
  );
}
