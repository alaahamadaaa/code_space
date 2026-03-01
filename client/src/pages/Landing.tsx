import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowRight, Code2, Cpu, Globe, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden">
          {/* Abstract background blobs */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/60 blur-[100px] rounded-full pointer-events-none -z-10" />
          
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 border border-primary/20">
              <Zap className="h-4 w-4" />
              <span>Interactive coding platform</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground max-w-4xl mx-auto leading-tight tracking-tighter mb-8">
              Master Web Development <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">By Writing Real Code</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Stop watching videos and start building. Interactive lessons with built-in code editors, live previews, and instant feedback.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all duration-300">
                  Start Learning for Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-white/50 backdrop-blur border-slate-200 hover:bg-white hover:-translate-y-1 transition-all duration-300">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-display font-bold mb-4">Everything you need to succeed</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Our platform is designed to take you from beginner to professional with hands-on practice.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {features.map((feature, i) => (
                <div key={i} className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 mb-6 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

const features = [
  {
    icon: <Code2 className="h-6 w-6" />,
    title: "Interactive Editor",
    desc: "Write HTML, CSS, and JavaScript directly in your browser. No local setup required to start learning."
  },
  {
    icon: <Globe className="h-6 w-6" />,
    title: "Live Preview",
    desc: "See your code changes rendered instantly as you type. Real-time visual feedback accelerates learning."
  },
  {
    icon: <Cpu className="h-6 w-6" />,
    title: "Knowledge Quizzes",
    desc: "Test your understanding after each lesson with interactive quizzes to reinforce core concepts."
  }
];
