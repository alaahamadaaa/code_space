// IStorage interface handles the business logic calls to mongoose models
import { 
  User, Course, Lesson, Progress, CodeSnapshot, Quiz, QuizResult 
} from './models';
import bcrypt from "bcryptjs";

export class Storage {
  async getUserByEmail(email: string) {
    return await User.findOne({ email });
  }

  async getUserById(id: string) {
    return await User.findById(id);
  }

  async createUser(data: any) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);
    
    const user = new User({
      name: data.name,
      email: data.email,
      passwordHash
    });
    
    await user.save();
    return user;
  }

  async validatePassword(password: string, hash: string) {
    return await bcrypt.compare(password, hash);
  }

  async getCourses() {
    return await Course.find().populate('lessons', '_id title order');
  }

  async getCourseById(id: string) {
    return await Course.findById(id).populate('lessons', '_id title order');
  }

  async getLessonById(id: string) {
    return await Lesson.findById(id);
  }

  async completeLesson(userId: string, courseId: string, lessonId: string) {
    let progress = await Progress.findOne({ userId, courseId });
    
    if (!progress) {
      progress = new Progress({ userId, courseId, completedLessons: [lessonId] });
    } else {
      if (!progress.completedLessons.includes(lessonId as any)) {
        progress.completedLessons.push(lessonId as any);
      }
    }
    
    // Calculate progress percent
    const course = await Course.findById(courseId);
    if (course && course.lessons.length > 0) {
      progress.progressPercent = Math.round((progress.completedLessons.length / course.lessons.length) * 100);
    }
    
    progress.updatedAt = new Date();
    await progress.save();
    return progress;
  }

  async getUserProgress(userId: string) {
    return await Progress.find({ userId }).populate('courseId', 'title thumbnail');
  }

  async saveCodeSnapshot(userId: string, lessonId: string, code: any) {
    let snapshot = await CodeSnapshot.findOne({ userId, lessonId });
    if (!snapshot) {
      snapshot = new CodeSnapshot({ userId, lessonId, ...code });
    } else {
      snapshot.html = code.html;
      snapshot.css = code.css;
      snapshot.js = code.js;
      snapshot.updatedAt = new Date();
    }
    await snapshot.save();
    return snapshot;
  }

  async getCodeSnapshot(userId: string, lessonId: string) {
    return await CodeSnapshot.findOne({ userId, lessonId });
  }

  async getQuiz(lessonId: string) {
    return await Quiz.findOne({ lessonId });
  }

  async submitQuiz(userId: string, lessonId: string, score: number, total: number) {
    let result = await QuizResult.findOne({ userId, lessonId });
    if (!result) {
      result = new QuizResult({ userId, lessonId, score, total });
    } else {
      result.score = score;
      result.total = total;
      result.submittedAt = new Date();
    }
    await result.save();
    return result;
  }
}

export const storage = new Storage();
