import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCourses } from "@/hooks/use-courses";
import { useMyProgress } from "@/hooks/use-progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { BookOpen, Trophy, Clock, ArrowRight, BookCheck } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: courses, isLoading: loadingCourses } = useCourses();
  const { data: progressItems, isLoading: loadingProgress } = useMyProgress();

  if (loadingCourses || loadingProgress) {
    return <div className="p-8 text-center"><span className="animate-pulse">Loading dashboard...</span></div>;
  }

  // Calculate some stats
  const enrolledCoursesCount = progressItems?.length || 0;
  const completedLessonsCount = progressItems?.reduce((acc, curr) => acc + curr.completedLessons.length, 0) || 0;

  // Find courses the user is enrolled in
  const enrolledCoursesData = courses?.filter(c => 
    progressItems?.some(p => p.courseId === c._id)
  ) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-2">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
        <p className="text-muted-foreground">Here's an overview of your learning journey.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="border-none shadow-md bg-gradient-to-br from-indigo-50 to-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-indigo-100 rounded-2xl text-indigo-600">
              <BookOpen className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Enrolled Courses</p>
              <p className="text-3xl font-bold font-display">{enrolledCoursesCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-gradient-to-br from-emerald-50 to-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-emerald-100 rounded-2xl text-emerald-600">
              <BookCheck className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Lessons Completed</p>
              <p className="text-3xl font-bold font-display">{completedLessonsCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-gradient-to-br from-amber-50 to-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-amber-100 rounded-2xl text-amber-600">
              <Trophy className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Achievements</p>
              <p className="text-3xl font-bold font-display">0</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display font-bold">Continue Learning</h2>
        <Link href="/courses">
          <Button variant="ghost" className="text-primary hover:text-primary/80">
            Browse all courses <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>

      {enrolledCoursesData.length === 0 ? (
        <Card className="border-dashed border-2 bg-slate-50/50">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="p-4 bg-white rounded-full shadow-sm mb-4">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No courses started yet</h3>
            <p className="text-muted-foreground max-w-md mb-6">Browse our catalog and enroll in your first course to start building your skills.</p>
            <Link href="/courses">
              <Button>Explore Courses</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {enrolledCoursesData.map(course => {
            const progress = progressItems?.find(p => p.courseId === course._id);
            const percent = progress?.progressPercent || 0;
            
            return (
              <Card key={course._id} className="overflow-hidden hover-card-effect group">
                <div className="flex flex-col sm:flex-row h-full">
                  <div className="sm:w-1/3 bg-slate-100 p-6 flex items-center justify-center">
                    {/* course placeholder thumbnail */}
                    <Code2 className="h-16 w-16 text-slate-400 group-hover:text-primary transition-colors" />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-md">
                        {course.level}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-display mb-1">{course.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {course.description}
                    </p>
                    
                    <div className="mt-auto space-y-3">
                      <div className="flex justify-between text-sm text-muted-foreground font-medium">
                        <span>{percent}% Complete</span>
                        <span>{progress?.completedLessons.length || 0} / {course.lessons.length} lessons</span>
                      </div>
                      <Progress value={percent} className="h-2 bg-slate-100" />
                      
                      <Link href={`/courses/${course._id}`}>
                        <Button className="w-full mt-4" variant="secondary">
                          Continue Course
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
