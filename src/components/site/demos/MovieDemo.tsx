import { useMemo, useState } from "react";
import { Star } from "lucide-react";
import { movieDemo } from "@/content/movie-demo";
import { cn } from "@/lib/utils";
import { DemoFrame, fieldClass } from "./DemoFrame";

type Tab = "user" | "movie";

export function MovieDemo() {
  const [tab, setTab] = useState<Tab>("user");
  const [userId, setUserId] = useState<number>(movieDemo.users[0].userId);
  const [movieId, setMovieId] = useState<number>(movieDemo.movies[0].movieId);

  const user = useMemo(() => movieDemo.users.find((u) => u.userId === userId)!, [userId]);
  const movie = useMemo(() => movieDemo.movies.find((m) => m.movieId === movieId)!, [movieId]);

  const tabClass = (active: boolean) =>
    cn(
      "rounded-sm border px-4 py-2 text-sm font-medium",
      active
        ? "border-foreground bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
    );

  return (
    <DemoFrame
      title="Try the movie recommender"
      intro={
        <>
          Pick a MovieLens user to see their top 10 recommendations, or pick a movie to see its
          closest neighbours. These lists were precomputed with the same item-item cosine similarity
          method from the notebook on the full ratings file (100,836 ratings from 610 users and
          9,724 movies).
        </>
      }
    >
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Recommendation type">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "user"}
          onClick={() => setTab("user")}
          className={tabClass(tab === "user")}
        >
          Top 10 for a user
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "movie"}
          onClick={() => setTab("movie")}
          className={tabClass(tab === "movie")}
        >
          Movies similar to a movie
        </button>
      </div>

      {tab === "user" ? (
        <div className="mt-5">
          <label htmlFor="movie-demo-user" className="block text-sm font-medium">
            MovieLens user
          </label>
          <select
            id="movie-demo-user"
            value={userId}
            onChange={(e) => setUserId(Number(e.target.value))}
            className={cn(fieldClass, "mt-2 sm:w-96")}
          >
            {movieDemo.users.map((u) => (
              <option key={u.userId} value={u.userId}>
                User {u.userId} · {u.ratedCount} ratings
              </option>
            ))}
          </select>

          <div className="mt-5">
            <p className="eyebrow text-muted-foreground">Some movies this user rated 4.5 or 5</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {user.liked.map((m) => (
                <li
                  key={m.title}
                  className="rounded-sm border border-border bg-background px-3 py-1.5 text-xs"
                >
                  {m.title}
                  <span className="ml-2 text-muted-foreground">{m.genres}</span>
                </li>
              ))}
            </ul>
          </div>

          <ol className="mt-6 divide-y divide-border border-y border-border">
            {user.recommendations.map((m, i) => (
              <li key={m.movieId} className="flex items-start gap-4 py-3">
                <span className="mt-0.5 w-5 shrink-0 font-mono text-xs text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{m.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{m.genres}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm">
                  <Star className="size-3.5 fill-brand text-brand" aria-hidden />
                  {m.predicted.toFixed(2)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">
            Predicted rating = movie average + weighted average of mean-centred ratings from the
            user&apos;s most similar movies. Movies the user already rated are left out.
          </p>
        </div>
      ) : (
        <div className="mt-5">
          <label htmlFor="movie-demo-movie" className="block text-sm font-medium">
            Choose a movie
          </label>
          <select
            id="movie-demo-movie"
            value={movieId}
            onChange={(e) => setMovieId(Number(e.target.value))}
            className={cn(fieldClass, "mt-2 sm:w-96")}
          >
            {movieDemo.movies.map((m) => (
              <option key={m.movieId} value={m.movieId}>
                {m.title}
              </option>
            ))}
          </select>

          <div className="mt-5">
            <p className="eyebrow text-muted-foreground">Closest movies to</p>
            <p className="mt-2 font-medium">
              {movie.title} <span className="text-muted-foreground">· {movie.genres}</span>
            </p>
          </div>

          <ol className="mt-5 divide-y divide-border border-y border-border">
            {movie.similar.map((m, i) => (
              <li key={m.movieId} className="flex items-start gap-4 py-3">
                <span className="mt-0.5 w-5 shrink-0 font-mono text-xs text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{m.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{m.genres}</p>
                </div>
                <span className="shrink-0 font-mono text-sm text-muted-foreground">
                  cosine {m.score.toFixed(3)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DemoFrame>
  );
}
