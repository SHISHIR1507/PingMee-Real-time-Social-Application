import { VideoIcon } from "lucide-react";

function CallButton({ handleVideoCall }) {
  return (
    <div className="absolute right-4 top-3 z-10">
      <button onClick={handleVideoCall} className="btn btn-primary btn-sm group gap-2 shadow-lg" aria-label="Start video call">
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary-content" />
          <span className="relative size-2 rounded-full bg-primary-content" />
        </span>
        <VideoIcon className="size-4 transition-transform group-hover:scale-110" aria-hidden="true" />
        <span className="hidden sm:inline" aria-hidden="true">Call</span>
      </button>
    </div>
  );
}

export default CallButton;
