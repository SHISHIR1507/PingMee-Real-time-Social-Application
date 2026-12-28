import Ghost from "./fx/Ghost";

function ChatLoader() {
  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col items-center justify-center gap-4 p-4" role="status">
      <Ghost size={100} mood="wow" />
      <p className="font-brand text-lg">Connecting to chat...</p>
    </div>
  );
}

export default ChatLoader;
