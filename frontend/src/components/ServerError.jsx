const ServerError = ({ onRetry }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-2xl font-bold">Could not reach the server</h1>
      <p className="opacity-70">Check your connection and try again.</p>
      <button className="btn btn-primary" onClick={onRetry}>Try again</button>
    </div>
  );
};

export default ServerError;
