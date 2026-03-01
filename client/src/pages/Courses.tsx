import { Link } from "wouter";
import { useCourses } from "@/hooks/use-courses";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Loader2 } from "lucide-react";

export default function Courses() {
  const { data: courses, isLoading } = useCourses();

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mb-12">
        <h1 className="text-4xl font-display font-bold tracking-tight mb-4">Course Catalog</h1>
        <p className="text-xl text-muted-foreground">
          Discover interactive courses designed to teach you modern web development through hands-on practice.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses?.map((course) => (
            <Card key={course._id} className="flex flex-col overflow-hidden hover-card-effect">
              {/* Image Header Placeholder */}
              <div className="h-48 bg-gradient-to-br from-primary/80 to-blue-600 p-6 flex flex-col justify-end relative">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay" />
                ) : null}
                <div className="relative z-10">
                  <Badge variant="secondary" className="mb-3 bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
                    {course.level}
                  </Badge>
                  <h2 className="text-2xl font-bold font-display text-white leading-tight">{course.title}</h2>
                </div>
              </div>
              
              <CardContent className="pt-6 flex-1">
                <p className="text-muted-foreground line-clamp-3 leading-relaxed">
                  {course.description}
                </p>
                <div className="flex items-center gap-4 mt-6 text-sm text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4" />
                    <span>{course.lessons.length} Lessons</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    <span>Self-paced</span>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="p-6 pt-0 mt-auto">
                <Link href={`/courses/${course._id}`} className="w-full">
                  <Button className="w-full h-11 text-base">View Course</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
