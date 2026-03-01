import { z } from "zod";
import {
  UserSchema,
  CourseSchema,
  LessonSchema,
  ProgressSchema,
  CodeSnapshotSchema,
  QuizSchema,
  QuizResultSchema,
} from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  unauthorized: z.object({ message: z.string() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/auth/register" as const,
      input: z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
      }),
      responses: {
        201: z.object({ token: z.string(), user: UserSchema }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.object({ token: z.string(), user: UserSchema }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: UserSchema,
        401: errorSchemas.unauthorized,
      },
    },
  },
  courses: {
    list: {
      method: "GET" as const,
      path: "/api/courses" as const,
      responses: {
        200: z.array(CourseSchema),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/courses/:id" as const,
      responses: {
        200: CourseSchema,
        404: errorSchemas.notFound,
      },
    },
  },
  lessons: {
    get: {
      method: "GET" as const,
      path: "/api/lessons/:id" as const,
      responses: {
        200: LessonSchema,
        404: errorSchemas.notFound,
      },
    },
  },
  progress: {
    completeLesson: {
      method: "POST" as const,
      path: "/api/progress/complete-lesson" as const,
      input: z.object({ lessonId: z.string(), courseId: z.string() }),
      responses: {
        200: ProgressSchema,
        401: errorSchemas.unauthorized,
      },
    },
    my: {
      method: "GET" as const,
      path: "/api/progress/my" as const,
      responses: {
        200: z.array(ProgressSchema),
        401: errorSchemas.unauthorized,
      },
    },
  },
  code: {
    save: {
      method: "POST" as const,
      path: "/api/code/save" as const,
      input: z.object({
        lessonId: z.string(),
        html: z.string(),
        css: z.string(),
        js: z.string(),
      }),
      responses: {
        200: CodeSnapshotSchema,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/code/:lessonId" as const,
      responses: {
        200: CodeSnapshotSchema,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  quizzes: {
    get: {
      method: "GET" as const,
      path: "/api/quizzes/:lessonId" as const,
      responses: {
        200: QuizSchema,
        404: errorSchemas.notFound,
      },
    },
    submit: {
      method: "POST" as const,
      path: "/api/quizzes/:lessonId/submit" as const,
      input: z.object({ answers: z.array(z.number()) }), // Array of selected option indices
      responses: {
        200: QuizResultSchema,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
