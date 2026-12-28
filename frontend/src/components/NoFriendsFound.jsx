import Ghost from "./fx/Ghost";

const NoFriendsFound = () => (
  <div className="ring-soft flex flex-col items-center gap-3 rounded-[2rem] bg-base-200/70 p-10 text-center">
    <Ghost size={90} mood="sad" />
    <h3 className="text-xl font-bold">No friends yet</h3>
    <p className="max-w-sm opacity-70">Connect with language partners below to start practicing together!</p>
  </div>
);

export default NoFriendsFound;
