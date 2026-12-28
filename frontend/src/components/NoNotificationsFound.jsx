import Ghost from "./fx/Ghost";

function NoNotificationsFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <Ghost size={110} mood="sleepy" />
      <h3 className="text-2xl font-bold">No notifications yet</h3>
      <p className="max-w-md opacity-70">When you receive friend requests or messages, they&apos;ll appear here.</p>
    </div>
  );
}

export default NoNotificationsFound;
