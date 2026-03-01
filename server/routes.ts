import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";
import { connectDB } from "./db";
import { Course, Lesson, Quiz } from "./models";
import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_super_secret_for_dev_only";

interface AuthRequest extends Request {
  userId?: string;
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Connect to MongoDB
  await connectDB();
  await seedDatabase();

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const data = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already in use", field: "email" });
      }

      const user = await storage.createUser(data);
      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.status(201).json({ 
        token, 
        user: { _id: user._id.toString(), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt.toISOString() } 
      });
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path[0] });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const data = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isValid = await storage.validatePassword(data.password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.status(200).json({ 
        token, 
        user: { _id: user._id.toString(), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt.toISOString() } 
      });
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path[0] });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.auth.me.path, authMiddleware, async (req: AuthRequest, res) => {
    const user = await storage.getUserById(req.userId!);
    if (!user) return res.status(401).json({ message: "User not found" });
    res.json({ _id: user._id.toString(), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt.toISOString() });
  });

  // Courses
  app.get(api.courses.list.path, authMiddleware, async (req, res) => {
    const courses = await storage.getCourses();
    res.json(courses);
  });

  app.get(api.courses.get.path, authMiddleware, async (req, res) => {
    const course = await storage.getCourseById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  });

  // Lessons
  app.get(api.lessons.get.path, authMiddleware, async (req, res) => {
    const lesson = await storage.getLessonById(req.params.id);
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    res.json(lesson);
  });

  // Progress
  app.post(api.progress.completeLesson.path, authMiddleware, async (req: AuthRequest, res) => {
    try {
      const data = api.progress.completeLesson.input.parse(req.body);
      const progress = await storage.completeLesson(req.userId!, data.courseId, data.lessonId);
      res.json(progress);
    } catch(e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.progress.my.path, authMiddleware, async (req: AuthRequest, res) => {
    const progress = await storage.getUserProgress(req.userId!);
    res.json(progress);
  });

  // Code
  app.post(api.code.save.path, authMiddleware, async (req: AuthRequest, res) => {
    try {
      const data = api.code.save.input.parse(req.body);
      const snapshot = await storage.saveCodeSnapshot(req.userId!, data.lessonId, {
        html: data.html, css: data.css, js: data.js
      });
      res.json(snapshot);
    } catch(e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.code.get.path, authMiddleware, async (req: AuthRequest, res) => {
    const snapshot = await storage.getCodeSnapshot(req.userId!, req.params.lessonId);
    if (!snapshot) return res.status(404).json({ message: "No code saved yet" });
    res.json(snapshot);
  });

  // Quiz
  app.get(api.quizzes.get.path, authMiddleware, async (req, res) => {
    const quiz = await storage.getQuiz(req.params.lessonId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json(quiz);
  });

  app.post(api.quizzes.submit.path, authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { answers } = api.quizzes.submit.input.parse(req.body);
      const quiz = await storage.getQuiz(req.params.lessonId);
      if (!quiz) return res.status(404).json({ message: "Quiz not found" });

      let score = 0;
      quiz.questions.forEach((q, idx) => {
        if (answers[idx] === q.correctIndex) score++;
      });

      const result = await storage.submitQuiz(req.userId!, req.params.lessonId, score, quiz.questions.length);
      res.json(result);
    } catch(e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  return httpServer;
}

// Seed function to populate some initial data if DB is empty
async function seedDatabase() {
  if (mongoose.connection.readyState !== 1) return; // DB not connected

  const coursesCount = await Course.countDocuments();
  if (coursesCount === 0) {
    console.log("Seeding initial data...");
    const course1 = new Course({
      title: "Introduction to HTML & CSS",
      description: "Learn the basics of building websites from scratch.",
      level: "Beginner",
      thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600",
    });
    await course1.save();

    const lesson1 = new Lesson({
      courseId: course1._id,
      title: "Your First Web Page",
      content: "Welcome to HTML! HTML is the standard markup language for documents designed to be displayed in a web browser.\n\n### Task:\nCreate an `<h1>` tag with 'Hello World' and a `<p>` tag with your name.",
      order: 1,
      starterCode: {
        html: "<!-- Write your HTML here -->\n\n",
        css: "body {\n  font-family: sans-serif;\n  padding: 20px;\n}",
        js: "// JS goes here"
      }
    });
    await lesson1.save();

    const lesson2 = new Lesson({
      courseId: course1._id,
      title: "Styling with CSS",
      content: "CSS describes how HTML elements should be displayed.\n\n### Task:\nAdd some colors to your text and change the background.",
      order: 2,
      starterCode: {
        html: "<h1 class='title'>Welcome to CSS</h1>\n<p>Styling is fun!</p>",
        css: "/* Style the .title class to be blue */\n",
        js: ""
      }
    });
    await lesson2.save();

    course1.lessons.push(lesson1._id, lesson2._id);
    await course1.save();

    const quiz1 = new Quiz({
      lessonId: lesson1._id,
      questions: [
        {
          questionText: "What does HTML stand for?",
          options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
          correctIndex: 0
        },
        {
          questionText: "Choose the correct HTML element for the largest heading:",
          options: ["<heading>", "<h6>", "<h1>", "<head>"],
          correctIndex: 2
        }
      ]
    });
    await quiz1.save();
    
    console.log("Database seeded successfully.");
  }
}
