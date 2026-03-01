import { z } from "zod";

export const UserSchema = z.object({
  _id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["student", "admin"]),
  createdAt: z.string(),
});

export const CourseSchema = z.object({
  _id: z.string(),
  title: z.string(),
  description: z.string(),
  level: z.string(),
  thumbnail: z.string(),
  lessons: z.array(z.string()), // Array of Lesson ObjectIds
  createdAt: z.string(),
});

export const LessonSchema = z.object({
  _id: z.string(),
  courseId: z.string(),
  title: z.string(),
  content: z.string(),
  order: z.number(),
  starterCode: z.object({
    html: z.string(),
    css: z.string(),
    js: z.string(),
  }),
  createdAt: z.string(),
});

export const ProgressSchema = z.object({
  _id: z.string(),
  userId: z.string(),
  courseId: z.string(),
  completedLessons: z.array(z.string()), // Array of Lesson ObjectIds
  progressPercent: z.number(),
  updatedAt: z.string(),
});

export const CodeSnapshotSchema = z.object({
  _id: z.string(),
  userId: z.string(),
  lessonId: z.string(),
  html: z.string(),
  css: z.string(),
  js: z.string(),
  updatedAt: z.string(),
});

export const QuizSchema = z.object({
  _id: z.string(),
  lessonId: z.string(),
  questions: z.array(
    z.object({
      questionText: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number(),
    })
  ),
});

export const QuizResultSchema = z.object({
  _id: z.string(),
  userId: z.string(),
  lessonId: z.string(),
  score: z.number(),
  total: z.number(),
  submittedAt: z.string(),
});

export type User = z.infer<typeof UserSchema>;
export type Course = z.infer<typeof CourseSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type Progress = z.infer<typeof ProgressSchema>;
export type CodeSnapshot = z.infer<typeof CodeSnapshotSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
export type QuizResult = z.infer<typeof QuizResultSchema>;
