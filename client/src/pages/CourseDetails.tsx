import { Link, useParams } from "wouter";
import { useCourse } from "@/hooks/use-courses";
import { useMyProgress } from "@/hooks/use-progress";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle2, Code2, PlayCircle, Lock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: course, isLoading } = useCourse(id || "");
  const { data: progressData } = useMyProgress();

  if (isLoading) return <div className="p-12 text-center">Loading course...</div>;
  if (!course) return <div className="p-12 text-center text-destructive">Course not found</div>;

  const progress = progressData?.find(p => p.courseId === course._id);
  const completedIds = progress?.completedLessons || [];
  
  // Logic to determine if a lesson is locked. 
  // Normally, lesson N is unlocked if lesson N-1 is completed.
  // For simplicity, let's unlock the first uncompleted lesson.
  let firstUncompletedIndex = course.lessons.findIndex(lId => !completedIds.includes(lId));
  if (firstUncompletedIndex === -1) firstUncompletedIndex = course.lessons.length; // All completed

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white border-b pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link href="/courses">
            <Button variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to courses
            </Button>
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
              <Code2 className="h-10 w-10 text-primary" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                  {course.level}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {course.lessons.length} Lessons
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4 text-slate-900">
                {course.title}
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
                {course.description}
              </p>
            </div>
            
            {/* Quick Action Card */}
            <div className="bg-white rounded-2xl p-6 shadow-xl shadow-black/5 border w-full md:w-80 shrink-0">
              <h3 className="font-semibold text-lg mb-4">Your Progress</h3>
              <div className="flex justify-between text-sm font-medium mb-2">
                <span>{progress?.progressPercent || 0}% Complete</span>
                <span className="text-slate-500">{completedIds.length}/{course.lessons.length}</span>
              </div>
              <Progress value={progress?.progressPercent || 0} className="h-2.5 mb-6" />
              
              {firstUncompletedIndex < course.lessons.length ? (
                <Link href={`/lesson/${course.lessons[firstUncompletedIndex]}`}>
                  <Button className="w-full h-12 text-base shadow-md">
                    <PlayCircle className="mr-2 h-5 w-5" />
                    {completedIds.length === 0 ? "Start Course" : "Continue"}
                  </Button>
                </Link>
              ) : (
                <Button className="w-full h-12 text-base bg-emerald-600 hover:bg-emerald-700" disabled>
                  <CheckCircle2 className="mr-2 h-5 w-5" /> Course Completed
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Syllabus */}
      <div className="container mx-auto px-4 max-w-5xl mt-12">
        <h2 className="text-2xl font-display font-bold mb-6">Course Syllabus</h2>
        
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="divide-y">
            {course.lessons.map((lessonId, index) => {
              const isCompleted = completedIds.includes(lessonId);
              // Unlock if it's completed, OR if it's the very next one to do.
              // (If we had detailed lesson objects, we'd show titles. Here we just show Lesson X)
              const isUnlocked = isCompleted || index === firstUncompletedIndex;
              
              return (
                <div 
                  key={lessonId} 
                  className={`p-5 flex items-center justify-between transition-colors ${isUnlocked ? 'hover:bg-slate-50 cursor-pointer' : 'opacity-60 bg-slate-50/50'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 ${
                      isCompleted ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                      isUnlocked ? 'bg-primary/10 border-primary/20 text-primary' :
                      'bg-slate-100 border-slate-200 text-slate-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : 
                       !isUnlocked ? <Lock className="h-4 w-4" /> :
                       <span className="font-semibold text-sm">{index + 1}</span>}
                    </div>
                    <div>
                      <h4 className={`font-semibold ${isUnlocked ? 'text-slate-900' : 'text-slate-500'}`}>
                        Lesson {index + 1} {/* Ideally we'd fetch lesson titles here */}
                      </h4>
                      <p className="text-sm text-slate-500">Interactive coding exercise</p>
                    </div>
                  </div>
                  
                  {isUnlocked && (
                    <Link href={`/lesson/${lessonId}`}>
                      <Button variant={isCompleted ? "ghost" : "secondary"} size="sm">
                        {isCompleted ? "Review" : "Start"}
                      </Button>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
