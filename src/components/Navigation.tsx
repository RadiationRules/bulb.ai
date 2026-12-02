import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BulbIcon } from "./BulbIcon";
import { AuthModal } from "./AuthModal";
import { SettingsModal } from "./SettingsModal";
import { ProfileModal } from "./ProfileModal";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  LogOut,
  User as UserIcon,
  Menu,
  X,
  Settings,
  Brain,
  MessageCircle,
  Search,
  Crown,
} from "lucide-react";

export const Navigation = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setIsOpen(false);
      navigate("/");
      toast.success("Signed out");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out. Please try again.");
    }
  };

  const handleOpenChat = () => {
    setIsOpen(false);
    if (user) navigate("/chat");
    else setShowAuthModal(true);
  };

  const handleGetStarted = () => {
    setIsOpen(false);
    if (user) navigate("/chat");
    else setShowAuthModal(true);
  };

  const handleOpenSettings = () => {
    setIsOpen(false);
    if (user) setShowSettings(true);
    else setShowAuthModal(true);
  };

  const featureLinkClass =
    "inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <nav aria-label="Main navigation" className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-lg border-b border-border/50 shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="BulbAI home"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <BulbIcon className="w-8 h-8" animated />
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-tech-blue to-bulb-glow bg-clip-text text-transparent">
              BulbAI
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            <Link to="/#features" className={featureLinkClass}>
              <Brain className="h-4 w-4" aria-hidden="true" />
              <span>Features</span>
            </Link>
            <Link
              to="/search"
              className={featureLinkClass}
              aria-current={location.pathname === "/search" ? "page" : undefined}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Community</span>
            </Link>
            <Link to="/pricing" className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-yellow-300 hover:bg-yellow-500/10">
              <Crown className="h-4 w-4" aria-hidden="true" />
              <span>Pricing</span>
            </Link>
            <Button size="sm" onClick={handleOpenChat} className="tech-gradient hover:opacity-90 transition-opacity">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              AI Chat
            </Button>
            <Button variant="ghost" size="sm" onClick={handleOpenSettings} className="text-muted-foreground hover:text-foreground">
              <Settings className="h-4 w-4" aria-hidden="true" />
              Settings
            </Button>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <>
                <span className="max-w-40 truncate text-sm text-muted-foreground hidden xl:inline">
                  {profile?.display_name || user.email}
                </span>
                <Button variant="ghost" size="sm" onClick={() => setShowProfile(true)} className="hover:bg-tech-blue/20">
                  <UserIcon className="h-4 w-4" aria-hidden="true" />
                  Profile
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="hover:bg-destructive/20 text-destructive"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setShowAuthModal(true)} className="border-border hover:bg-secondary/50 hover:border-tech-blue">
                  Sign In
                </Button>
                <Button onClick={handleGetStarted} className="tech-gradient hover:opacity-90 transition-opacity">
                  Get Started Free
                </Button>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen((open) => !open)}
            className="min-h-11 min-w-11 text-muted-foreground hover:text-foreground lg:hidden"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </Button>
        </div>

        {isOpen && (
          <div id="mobile-navigation" className="lg:hidden mt-3 border-t border-border/50 pt-3 animate-fade-in">
            <div className="space-y-1">
              <Link to="/#features" className={`${featureLinkClass} flex w-full`}>
                <Brain className="h-4 w-4" aria-hidden="true" />
                Features
              </Link>
              <Link to="/search" className={`${featureLinkClass} flex w-full`}>
                <Search className="h-4 w-4" aria-hidden="true" />
                Community Search
              </Link>
              <Link to="/pricing" className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-yellow-300 hover:bg-yellow-500/10">
                <Crown className="h-4 w-4" aria-hidden="true" />
                Pricing
              </Link>
              <Button variant="ghost" onClick={handleOpenChat} className="min-h-11 w-full justify-start text-muted-foreground hover:text-foreground">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                AI Chat
              </Button>
              <Button variant="ghost" onClick={handleOpenSettings} className="min-h-11 w-full justify-start text-muted-foreground hover:text-foreground">
                <Settings className="h-4 w-4" aria-hidden="true" />
                Settings
              </Button>

              <div className="pt-3 border-t border-border/50 mt-3 space-y-2">
                {user ? (
                  <>
                    <p className="px-3 pb-2 text-sm text-muted-foreground break-words">
                      Signed in as {profile?.display_name || user.email}
                    </p>
                    <Button variant="outline" className="min-h-11 w-full justify-start" onClick={() => { setIsOpen(false); setShowProfile(true); }}>
                      <UserIcon className="h-4 w-4" aria-hidden="true" />
                      Profile
                    </Button>
                    <Button variant="outline" onClick={handleLogout} className="min-h-11 w-full justify-start text-destructive">
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={() => { setIsOpen(false); setShowAuthModal(true); }} className="min-h-11 w-full">
                      Sign In
                    </Button>
                    <Button onClick={handleGetStarted} className="min-h-11 w-full tech-gradient">
                      Get Started Free
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <AuthModal open={showAuthModal} onOpenChange={setShowAuthModal} />
      <SettingsModal open={showSettings} onOpenChange={setShowSettings} />
      <ProfileModal open={showProfile} onOpenChange={setShowProfile} />
    </nav>
  );
};
