import { ArrowUpRight } from "lucide-react";
import { AslDemo } from "./AslDemo";
import { DemoFrame } from "./DemoFrame";
import { LibraryDemo } from "./LibraryDemo";
import { MovieDemo } from "./MovieDemo";
import { NepaliSentimentDemo } from "./NepaliSentimentDemo";
import { WeatherDemo } from "./WeatherDemo";

export { DEMO_SLUGS, hasDemo } from "@/content/demo-slugs";

export function ProjectDemo({ slug }: { slug: string }) {
  if (slug === "mamamate-pregnancy-companion") {
    return (
      <DemoFrame
        title="Open the live MamaMate app"
        intro={
          <>
            MamaMate is deployed on Vercel. Open the live app to try the pregnancy tracker, the
            wellness tools and the assistant. The assistant answers from trusted maternal-health
            sources and shows the source links with each answer.
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://mamamate-delta.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Open MamaMate
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <span className="font-mono text-xs text-muted-foreground">mamamate-delta.vercel.app</span>
        </div>
      </DemoFrame>
    );
  }
  if (slug === "nepali-sentiment-analysis") return <NepaliSentimentDemo />;
  if (slug === "movie-recommendation-system") return <MovieDemo />;
  if (slug === "asl-hand-detection-classification") return <AslDemo />;
  if (slug === "library-management-system") return <LibraryDemo />;
  if (slug === "weather-data-analysis") return <WeatherDemo />;
  return null;
}
