import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import toast from "react-hot-toast";
import { SearchIcon, UsersIcon } from "lucide-react";
import { getUserFriends, removeFriend } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { stagger } from "../lib/motion";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";
import Reveal from "../components/fx/Reveal";
import Scribble from "../components/fx/Scribble";

const FriendsPage = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const { data: friends = [], isLoading: loadingFriends } = useQuery({ queryKey: ["friends"], queryFn: getUserFriends });

  const removeMutation = useMutation({
    mutationFn: removeFriend,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter((f) => [f.fullName, f.nativeLanguage, f.learningLanguage, f.location].some((v) => v?.toLowerCase().includes(q)));
  }, [friends, filter]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-10 sm:px-6 lg:pt-16">
      <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"><span className="size-2 rounded-full bg-primary" />Your circle</p>
          <h1 className="font-display text-5xl font-black leading-none sm:text-7xl">
            Your Friends{" "}
            {friends.length > 0 && <Scribble color="oklch(var(--p))" className="text-primary">{friends.length}</Scribble>}
          </h1>
          <p className="mt-4 opacity-70">
            {friends.length > 0 ? `${friends.length} friend${friends.length === 1 ? "" : "s"}` : "No friends yet"}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {friends.length > 0 && (
            <label className="relative">
              <span className="sr-only">Filter friends</span>
              <SearchIcon className="absolute left-4 top-1/2 size-4 -translate-y-1/2 opacity-50" aria-hidden="true" />
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by name or language"
                className="input w-full rounded-full border-base-content/10 bg-base-200 pl-11 focus:border-primary focus:outline-none sm:w-72" />
            </label>
          )}
          <Link to="/notifications" className="btn btn-ghost gap-2 border border-base-content/15">
            <UsersIcon className="size-4" aria-hidden="true" />
            Friend Requests
          </Link>
        </div>
      </Reveal>

      {loadingFriends ? (
        <div className="flex justify-center py-12"><span className="loading loading-dots loading-lg text-primary" /></div>
      ) : friends.length === 0 ? (
        <NoFriendsFound />
      ) : (
        <motion.div layout variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {shown.map((friend) => (
              <FriendCard
                key={friend._id}
                friend={friend}
                onRemove={removeMutation.mutate}
                isRemoving={removeMutation.isPending && removeMutation.variables === friend._id}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      {friends.length > 0 && shown.length === 0 && <p className="py-10 text-center opacity-60">Nobody matches “{filter}”.</p>}
    </div>
  );
};

export default FriendsPage;
