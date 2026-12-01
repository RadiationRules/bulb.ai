import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/Navigation";
import { BulbIcon } from "@/components/BulbIcon";
import { FeatureCard } from "@/components/FeatureCard";
import { ChatInterface } from "@/components/ChatInterface";
import { useAuth } from "@/hooks/useAuth";
import { Code, Lightbulb, Hammer, Zap, Brain, Rocket, MessageCircle, Search } from "lucide-react";
import heroImage from "@/assets/hero-bulbai.jpg";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showChat, setShowChat] = useState(false);
  const [isChatFullscreen, setIsChatFullscreen] = useState(false);

  const handleGetStarted = () => navigate(user ? "/dashboard" : "/auth");

  const handleWatchDemo = () => {
    setShowChat(true);
    setIsChatFullscreen(true);
  };

  const handleChatClose = () => {
    setShowChat(false);
    setIsChatFullscreen(false);
  };

  const handleToggleFullscreen = () => {
    if (!showChat) {
      setShowChat(true);
      setIsChatFullscreen(true);
    } else {
      setIsChatFullscreen((fullscreen) => !fullscreen);
    }
  };

  return (
    <div className="min-h-dvh overflow-hidden bg-background">
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background/90" />
        <div className="grid-background" />
      </div>

      <div className="relative z-10">
        <Navigation />

        <main>
          <section className="relative overflow-hidden pb-14 pt-28 sm:pb-20 sm:pt-32" aria-labelledby="hero-title">
            <div className="absolute inset-0 bg-gradient-to-br from-background to-background/50" aria-hidden="true" />
            <div className="container relative z-10 mx-auto px-4 sm:px-6">
              <div className="flex flex-col items-center gap-10 lg:flex-row lg:gap-12">
                <div className="w-full flex-1 text-center lg:text-left">
                  <div className="mb-5 flex items-center justify-center gap-3 opacity-0 animate-fade-in-left lg:justify-start">
                    <BulbIcon className="h-12 w-12 animate-scale-in sm:h-16 sm:w-16" animated />
                    <p className="bg-gradient-to-r from-tech-blue via-tech-purple to-bulb-glow bg-clip-text text-4xl font-bold text-transparent sm:text-5xl lg:text-7xl">
                      BulbAI
                    </p>
                  </div>

                  <h1 id="hero-title" className="mb-5 break-words text-3xl font-bold leading-tight text-foreground opacity-0 animate-fade-in-up animation-delay-200 sm:text-4xl lg:text-5xl">
                    Your Complete Development Platform
                  </h1>

                  <p className="mx-auto mb-7 max-w-2xl break-words text-base leading-relaxed text-muted-foreground opacity-0 animate-fade-in-up animation-delay-400 sm:text-xl lg:mx-0">
                    Build, collaborate, and deploy projects with AI assistance. Join developers creating amazing applications with BulbAI.
                  </p>

                  <div className="flex w-full flex-col justify-center gap-3 opacity-0 animate-fade-in-up animation-delay-600 sm:flex-row sm:gap-4 lg:justify-start">
                    <Button size="lg" onClick={handleGetStarted} className="tech-gradient button-hover-glow min-h-12 w-full px-6 text-base shadow-lg sm:w-auto sm:px-8 sm:text-lg">
                      <Zap className="h-5 w-5" aria-hidden="true" />
                      {user ? "Open Dashboard" : "Get Started Free"}
                    </Button>
                    <Button variant="outline" size="lg" onClick={handleWatchDemo} className="min-h-12 w-full px-6 text-base sm:w-auto sm:px-8 sm:text-lg">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      Try AI Assistant
                    </Button>
                  </div>
                </div>

                <div className="w-full flex-1 opacity-0 animate-fade-in-right animation-delay-400">
                  <img
                    src={heroImage}
                    alt="A glowing BulbAI workspace with code and deployment tools"
                    className="mx-auto w-full max-w-2xl rounded-2xl shadow-2xl transition-transform duration-500 sm:hover:scale-[1.02]"
                  />
                </div>
              </div>
            </div>
          </section>

          <section id="features" className="relative scroll-mt-24 py-16 sm:py-20" aria-labelledby="features-title">
            <div className="container mx-auto px-4 sm:px-6">
              <div className="mb-10 text-center sm:mb-14">
                <h2 id="features-title" className="mb-4 break-words text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                  Everything You Need to Build
                </h2>
                <p className="mx-auto max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-xl">
                  From idea to deployment — BulbAI provides all the tools for modern development.
                </p>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                <FeatureCard
                  icon={Code}
                  title="AI-Powered Workspace"
                  description="Code with intelligent assistance. Get real-time suggestions, debugging help, and architecture guidance from our AI copilot."
                />
                <FeatureCard
                  icon={Brain}
                  title="Project Management"
                  description="Organize your projects, collaborate with others, and track your progress. Public and private projects supported."
                />
                <FeatureCard
                  icon={Rocket}
                  title="Instant Deployment"
                  description="Deploy your projects instantly with our integrated hosting. Share your work with the world in just one click."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {[
                  { icon: Lightbulb, title: "Smart Insights", description: "AI-powered code analysis and optimization", color: "text-bulb-glow" },
                  { icon: Hammer, title: "Full-Stack Support", description: "Frontend, backend, and database tools", color: "text-tech-blue" },
                  { icon: Zap, title: "Lightning Fast", description: "Instant responses and real-time collaboration", color: "text-tech-purple" },
                ].map(({ icon: Icon, title, description, color }) => (
                  <article key={title} className="flex items-start gap-4 rounded-xl border border-border/60 bg-gradient-to-br from-card to-card/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 sm:p-6">
                    <Icon className={`h-8 w-8 shrink-0 ${color}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <h3 className="mb-1 break-words font-semibold text-foreground">{title}</h3>
                      <p className="break-words text-sm leading-relaxed text-muted-foreground">{description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="cta-section" className="relative py-16 sm:py-20" aria-labelledby="cta-title">
            <div className="absolute inset-0 bg-gradient-to-r from-tech-blue/10 via-tech-purple/10 to-bulb-glow/10" aria-hidden="true" />
            <div className="container relative z-10 mx-auto px-4 text-center sm:px-6">
              <BulbIcon className="mx-auto mb-6 h-16 w-16 sm:h-20 sm:w-20" animated />
              <h2 id="cta-title" className="mb-4 break-words text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                Ready to Start Building?
              </h2>
              <p className="mx-auto mb-7 max-w-2xl text-base text-muted-foreground sm:text-xl">
                {user ? "Welcome back! Continue working on your projects." : "Join developers building the future with BulbAI."}
              </p>
              <Button size="lg" onClick={handleGetStarted} className="tech-gradient min-h-12 w-full px-8 text-base shadow-lg transition-all duration-300 hover:scale-[1.02] hover:opacity-90 sm:w-auto sm:px-12 sm:text-lg">
                {user ? "Continue Building" : "Start Your Journey"}
              </Button>
            </div>
          </section>
        </main>

        <footer className="border-t border-border/50 py-10">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
              <Link to="/" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="BulbAI home">
                <BulbIcon className="h-8 w-8" />
                <span className="bg-gradient-to-r from-tech-blue to-bulb-glow bg-clip-text text-2xl font-bold text-transparent">BulbAI</span>
              </Link>
              <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm">
                <Link to="/#features" className="rounded-sm py-2 text-muted-foreground transition-colors hover:text-foreground">Features</Link>
                <Link to="/search" className="inline-flex items-center gap-1 rounded-sm py-2 text-muted-foreground transition-colors hover:text-foreground">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />Community
                </Link>
                <button type="button" onClick={handleWatchDemo} className="rounded-sm py-2 text-muted-foreground transition-colors hover:text-foreground">AI Assistant</button>
              </nav>
              <p className="text-sm text-muted-foreground">&copy; 2026 BulbAI. Building the future of development.</p>
            </div>
          </div>
        </footer>
      </div>

      {showChat && (
        <ChatInterface isFullscreen={isChatFullscreen} onToggleFullscreen={handleToggleFullscreen} onClose={handleChatClose} />
      )}
    </div>
  );
};

export default Index;
