import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { HelmetProvider } from "react-helmet-async";
import ScrollProgress from "./components/ScrollProgress";
import BackToTop from "./components/BackToTop";
import PageLoadingSkeleton from "./components/PageLoadingSkeleton";

// Load all translations
import "./i18n";

// Lazy-loaded pages for code splitting
const Home = lazy(() => import("./pages/Home"));
const AutomationHome = lazy(() => import("./pages/AutomationHome"));
const Platform = lazy(() => import("./pages/Platform"));
const Education = lazy(() => import("./pages/Education"));
const VoiceOperator = lazy(() => import("./pages/VoiceOperator"));

function Router() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/platform"} component={Platform} />
        <Route path={"/education"} component={Education} />
        <Route path={"/automation"} component={AutomationHome} />
        <Route path={"/voice-operator"} component={VoiceOperator} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider
          defaultTheme="dark"
        >
          <LanguageProvider>
            <TooltipProvider>
              <ScrollProgress />
              <Toaster />
              <Router />
              <BackToTop />
            </TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
