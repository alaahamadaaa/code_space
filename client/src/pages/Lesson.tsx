import { useState, useEffect, useRef } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useLesson, useCodeSnapshot, useSaveCode } from "@/hooks/use-lessons";
import { useCompleteLesson } from "@/hooks/use-progress";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Play, Save, CheckCircle, ArrowLeft, Loader2, LayoutPanelLeft } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

type FileType = 'html' | 'css' | 'js';

export default function Lesson() {
  const { id } = useParams<{ id: string }>();
  const lessonId = id || "";
  const [, setLocation] = useLocation();
  
  const { data: lesson, isLoading: loadingLesson } = useLesson(lessonId);
  const { data: snapshot, isLoading: loadingSnapshot } = useCodeSnapshot(lessonId);
  
  const saveMutation = useSaveCode();
  const completeMutation = useCompleteLesson();

  const [activeFile, setActiveFile] = useState<FileType>('html');
  const [code, setCode] = useState({ html: '', css: '', js: '' });
  const [iframeSrc, setIframeSrc] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize code from snapshot or starter code
  useEffect(() => {
    if (lesson && !isInitialized && !loadingSnapshot) {
      if (snapshot) {
        setCode({ html: snapshot.html, css: snapshot.css, js: snapshot.js });
      } else {
        setCode({
          html: lesson.starterCode.html || '',
          css: lesson.starterCode.css || '',
          js: lesson.starterCode.js || ''
        });
      }
      setIsInitialized(true);
    }
  }, [lesson, snapshot, loadingSnapshot, isInitialized]);

  // Initial Run when initialized
  useEffect(() => {
    if (isInitialized) {
      handleRun();
    }
  }, [isInitialized]);

  const handleEditorChange = (value: string | undefined) => {
    setCode(prev => ({ ...prev, [activeFile]: value || '' }));
  };

  const handleRun = () => {
    const combinedCode = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>${code.css}</style>
        </head>
        <body>
          ${code.html}
          <script>${code.js}</script>
        </body>
      </html>
    `;
    setIframeSrc(combinedCode);
  };

  const handleSave = () => {
    saveMutation.mutate({
      lessonId,
      html: code.html,
      css: code.css,
      js: code.js
    });
  };

  const handleComplete = () => {
    // Save code first
    handleSave();
    // Mark complete
    if (lesson) {
      completeMutation.mutate(
        { lessonId, courseId: lesson.courseId },
        {
          onSuccess: () => {
            setLocation(`/quiz/${lessonId}`);
          }
        }
      );
    }
  };

  if (loadingLesson || !isInitialized) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#1e1e1e] text-white">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!lesson) return <div>Lesson not found</div>;

  return (
    <div className="h-screen w-full flex flex-col bg-background overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b bg-white flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link href={`/courses/${lesson.courseId}`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-1.5 rounded-md">
              <LayoutPanelLeft className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold text-sm">Lesson {lesson.order}: {lesson.title}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="h-9 font-medium"
          >
            {saveMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Progress
          </Button>
          <Button 
            size="sm" 
            onClick={handleComplete}
            disabled={completeMutation.isPending}
            className="h-9 font-medium bg-emerald-600 hover:bg-emerald-700"
          >
            {completeMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
            Complete & Take Quiz
          </Button>
        </div>
      </header>

      {/* Main IDE Layout */}
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Left Pane: Instructions */}
        <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
          <ScrollArea className="h-full bg-slate-50 border-r">
            <div className="p-8 pb-20">
              <h1 className="text-3xl font-display font-bold mb-6">{lesson.title}</h1>
              <div className="prose-lesson">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {lesson.content}
                </ReactMarkdown>
              </div>
            </div>
          </ScrollArea>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-border" />

        {/* Right Pane: Code + Preview */}
        <ResizablePanel defaultSize={70}>
          <ResizablePanelGroup direction="vertical">
            {/* Editor Top Half */}
            <ResizablePanel defaultSize={60}>
              <div className="h-full flex flex-col bg-[#1e1e1e]">
                <div className="flex items-center justify-between px-4 h-11 bg-[#252526] border-b border-black/20 shrink-0">
                  <Tabs value={activeFile} onValueChange={(v) => setActiveFile(v as FileType)} className="h-full">
                    <TabsList className="h-full bg-transparent p-0 rounded-none border-none flex gap-1">
                      <TabsTrigger 
                        value="html" 
                        className="rounded-none h-full data-[state=active]:bg-[#1e1e1e] data-[state=active]:text-[#e34c26] data-[state=active]:border-t-2 data-[state=active]:border-t-[#e34c26] data-[state=active]:shadow-none font-mono text-xs text-slate-400"
                      >
                        index.html
                      </TabsTrigger>
                      <TabsTrigger 
                        value="css" 
                        className="rounded-none h-full data-[state=active]:bg-[#1e1e1e] data-[state=active]:text-[#264de4] data-[state=active]:border-t-2 data-[state=active]:border-t-[#264de4] data-[state=active]:shadow-none font-mono text-xs text-slate-400"
                      >
                        styles.css
                      </TabsTrigger>
                      <TabsTrigger 
                        value="js" 
                        className="rounded-none h-full data-[state=active]:bg-[#1e1e1e] data-[state=active]:text-[#f0db4f] data-[state=active]:border-t-2 data-[state=active]:border-t-[#f0db4f] data-[state=active]:shadow-none font-mono text-xs text-slate-400"
                      >
                        script.js
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                  
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={handleRun}
                    className="h-7 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-400/10 font-medium"
                  >
                    <Play className="h-3.5 w-3.5 mr-1.5 fill-current" /> Run Code
                  </Button>
                </div>
                
                <div className="flex-1 overflow-hidden pt-2">
                  <Editor
                    height="100%"
                    language={activeFile === 'js' ? 'javascript' : activeFile}
                    theme="vs-dark"
                    value={code[activeFile]}
                    onChange={handleEditorChange}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', monospace",
                      padding: { top: 16 },
                      scrollBeyondLastLine: false,
                      smoothScrolling: true,
                    }}
                  />
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-border" />

            {/* Preview Bottom Half */}
            <ResizablePanel defaultSize={40}>
              <div className="h-full bg-white flex flex-col">
                <div className="h-8 bg-slate-100 border-b flex items-center px-3 text-xs font-medium text-slate-500 font-mono shrink-0">
                  <Globe className="h-3.5 w-3.5 mr-2" /> Live Preview
                </div>
                <iframe
                  title="preview"
                  className="flex-1 w-full border-none"
                  sandbox="allow-scripts"
                  srcDoc={iframeSrc}
                />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

// Icon stub
function Globe(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
}
