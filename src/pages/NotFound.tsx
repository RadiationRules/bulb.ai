import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Home, Search } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { BulbIcon } from "@/components/BulbIcon";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-background">
      <Navigation />
      <main className="container mx-auto flex min-h-dvh items-center justify-center px-4 pb-12 pt-28">
        <div className="w-full max-w-lg rounded-2xl border border-border/60 bg-card/70 p-6 text-center shadow-xl backdrop-blur-sm sm:p-10">
          <BulbIcon className="mx-auto mb-5 h-14 w-14" animated />
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-bulb-glow">404 error</p>
          <h1 className="mb-3 text-3xl font-bold text-foreground sm:text-4xl">This page isn’t wired up</h1>
          <p className="mb-3 text-muted-foreground">
            The address may be outdated or mistyped. You can head back, return home, or explore community projects.
          </p>
          <code className="mb-7 block break-all rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            {location.pathname}
          </code>
          <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild className="tech-gradient">
              <Link to="/"><Home aria-hidden="true" />Return home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/search"><Search aria-hidden="true" />Explore projects</Link>
            </Button>
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft aria-hidden="true" />Go back
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
