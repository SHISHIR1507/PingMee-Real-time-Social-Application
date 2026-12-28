import Ghost from "./fx/Ghost";

const PageLoader = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-base-100" role="status">
    <Ghost size={110} mood="wow" />
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-2.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
    <span className="sr-only">Loading</span>
  </div>
);
export default PageLoader;
