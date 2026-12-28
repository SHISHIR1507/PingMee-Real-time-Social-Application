import { useMemo } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import toast from "react-hot-toast";
import { ArrowDownIcon, CheckIcon, CommandIcon, MapPinIcon, SparklesIcon, UserPlusIcon, XIcon } from "lucide-react";
import {
  deleteFriendRequest, getFriendRequests, getOutgoingFriendReqs, getRecommendedUsers, getUserFriends, sendFriendRequest,
} from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { capitalize } from "../lib/format";
import useAuthUser from "../hooks/useAuthUser";
import FriendCard from "../components/FriendCard";
import Avatar from "../components/Avatar";
import LangBridge from "../components/LangBridge";
import NoFriendsFound from "../components/NoFriendsFound";
import { openCommandMenu } from "../lib/commandMenu";
import Ghost from "../components/fx/Ghost";
import Fireflies from "../components/fx/Fireflies";
import Marquee from "../components/fx/Marquee";
import { GREETINGS } from "../constants";
import Reveal from "../components/fx/Reveal";
import { EASE, rise, stagger } from "../lib/motion";
import Scribble from "../components/fx/Scribble";
import CountUp from "../components/fx/CountUp";
import TiltCard from "../components/fx/TiltCard";
import { burst } from "../components/fx/burst";

const greetingFor = (h) => (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");

const isPerfectMatch = (me, other) =>
  Boolean(me && other) &&
  other.nativeLanguage?.toLowerCase() === me.learningLanguage?.toLowerCase() &&
  other.learningLanguage?.toLowerCase() === me.nativeLanguage?.toLowerCase();

const Orbit = () => (
  <div className="relative mx-auto grid aspect-square w-full max-w-[22rem] place-items-center">
    <div className="absolute inset-6 rounded-full border border-dashed border-base-content/15 animate-spin-slow" />
    <div className="absolute inset-16 rounded-full border border-base-content/10" />
    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,oklch(var(--p)/.22),transparent_60%)]" />
    <Ghost size={150} mood="happy" />
    {GREETINGS.slice(0, 6).map((g, i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <motion.span
          key={g}
          className="glass ring-soft absolute rounded-full px-3 py-1.5 text-sm font-semibold"
          style={{ left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%`, x: "-50%", y: "-50%" }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1, y: ["-50%", "-62%", "-50%"] }}
          transition={{ delay: 0.3 + i * 0.12, duration: 0.6, ease: EASE, y: { duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" } }}
        >
          {g}
        </motion.span>
      );
    })}
  </div>
);

const Stat = ({ id, value, label, color }) => (
  <Reveal className="flex flex-col gap-3">
    <span data-testid={id} className="font-display text-6xl font-black leading-none sm:text-7xl">
      <Scribble color={color}><CountUp value={value} /></Scribble>
    </span>
    <span className="max-w-[12rem] text-sm opacity-70">{label}</span>
  </Reveal>
);

const HomePage = () => {
  const queryClient = useQueryClient();
  const { authUser } = useAuthUser();
  const firstName = authUser?.fullName?.split(" ")[0] || "friend";

  const { data: friends = [], isLoading: loadingFriends } = useQuery({ queryKey: ["friends"], queryFn: getUserFriends });
  const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({ queryKey: ["users"], queryFn: getRecommendedUsers });
  const { data: outgoingFriendReqs } = useQuery({ queryKey: ["outgoingFriendReqs"], queryFn: getOutgoingFriendReqs });
  const { data: requests } = useQuery({ queryKey: ["friendRequests"], queryFn: getFriendRequests });

  const refreshOutgoing = () => queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
  const showError = (error) => toast.error(getErrorMessage(error));

  const sendRequest = useMutation({ mutationFn: sendFriendRequest, onSuccess: refreshOutgoing, onError: showError });
  const cancelRequest = useMutation({ mutationFn: deleteFriendRequest, onSuccess: refreshOutgoing, onError: showError });

  // recipient id -> request id, recomputed whenever the outgoing list changes.
  const outgoingRequestByUser = useMemo(
    () => new Map((outgoingFriendReqs || []).map((req) => [req.recipient._id, req._id])),
    [outgoingFriendReqs]
  );
  const sendingTo = sendRequest.isPending ? sendRequest.variables : null;
  const perfect = recommendedUsers.filter((u) => isPerfectMatch(authUser, u)).length;

  return (
    <div className="space-y-24 sm:space-y-32">
      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-16">
        <Fireflies className="opacity-70" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            {authUser?.nativeLanguage && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE, duration: 0.6 }}>
                <LangBridge native={authUser.nativeLanguage} learning={authUser.learningLanguage} className="mb-6" />
              </motion.div>
            )}
            <h1 className="font-display text-5xl font-black leading-[0.95] sm:text-7xl xl:text-8xl">
              <motion.span className="block opacity-60" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 0.6, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                {greetingFor(new Date().getHours())},
              </motion.span>{" "}
              <motion.span className="shimmer-text block" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}>
                {firstName}.
              </motion.span>
            </h1>
            <motion.p className="mt-6 max-w-lg text-lg opacity-75" initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} transition={{ delay: 0.35 }}>
              Who are you practising {capitalize(authUser?.learningLanguage) || "a new language"} with today? Pingy found{" "}
              <strong className="text-primary">{recommendedUsers.length} people</strong> who&apos;d love to swap words with you.
            </motion.p>
            <motion.div className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, ease: EASE }}>
              <a href="#discover" className="btn btn-primary btn-lg gap-2 px-7">
                Find partners <ArrowDownIcon className="size-4" aria-hidden="true" />
              </a>
              <button type="button" onClick={openCommandMenu} className="btn btn-ghost btn-lg gap-2 border border-base-content/15 px-7">
                Jump anywhere <kbd className="flex items-center rounded-md bg-base-300 px-1.5 text-xs"><CommandIcon className="size-3" />K</kbd>
              </button>
            </motion.div>
          </div>
          <Orbit />
        </div>

        <div className="relative mt-16 grid grid-cols-1 gap-10 sm:grid-cols-3">
          <Stat id="stat-friends" value={friends.length} label="Friends you can message or call right now" color="oklch(var(--p))" />
          <Stat id="stat-requests" value={requests?.incomingReqs?.length || 0} label="Friend requests waiting for your answer" color="oklch(var(--a))" />
          <Stat id="stat-matches" value={perfect} label="Perfect matches: they speak what you learn, and learn what you speak" color="oklch(var(--s))" />
        </div>
      </section>

      {/* KINETIC BAND */}
      <section className="-rotate-2 space-y-2 py-4" aria-hidden="true">
        <Marquee className="bg-primary py-4 text-primary-content" itemClassName="font-display text-5xl font-black sm:text-7xl" />
        <Marquee reverse className="py-2 text-base-content/70" itemClassName="font-display text-5xl font-black text-stroke sm:text-7xl" words={GREETINGS.slice().reverse()} />
      </section>

      {/* FRIENDS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"><span className="size-2 rounded-full bg-primary" />Your circle</p>
            <h2 className="font-display text-4xl font-black sm:text-5xl">Your Friends</h2>
          </div>
          <Link to="/notifications" className="btn btn-ghost gap-2 border border-base-content/15">
            Friend Requests {requests?.incomingReqs?.length ? <span className="badge badge-accent">{requests.incomingReqs.length}</span> : null}
          </Link>
        </Reveal>

        {loadingFriends ? (
          <SkeletonGrid />
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {friends.map((friend) => <FriendCard key={friend._id} friend={friend} />)}
          </motion.div>
        )}
      </section>

      {/* DISCOVER */}
      <section id="discover" className="relative scroll-mt-28 bg-base-200/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="mb-10 max-w-2xl">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary"><SparklesIcon className="size-4" aria-hidden="true" />Picked for you</p>
            <h2 className="font-display text-4xl font-black sm:text-6xl">Meet New People</h2>
            <p className="mt-3 text-lg opacity-70">Discover perfect language exchange partners based on your profile</p>
          </Reveal>

          {loadingUsers ? (
            <SkeletonGrid />
          ) : recommendedUsers.length === 0 ? (
            <div className="card ring-soft items-center bg-base-200 p-10 text-center">
              <Ghost size={90} mood="sleepy" />
              <h3 className="mt-4 text-lg font-bold">No recommendations available</h3>
              <p className="opacity-70">Check back later for new people worldwide!</p>
            </div>
          ) : (
            <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendedUsers.map((user) => {
                const sentRequestId = outgoingRequestByUser.get(user._id);
                const match = isPerfectMatch(authUser, user);
                return (
                  <motion.div key={user._id} variants={rise}>
                    <TiltCard className="card ring-soft h-full overflow-hidden bg-base-100">
                      <div className="relative h-24 overflow-hidden bg-gradient-to-br from-primary/30 via-secondary/20 to-transparent">
                        <span className="absolute -right-4 -top-6 font-display text-8xl font-black opacity-10">{user.nativeLanguage?.slice(0, 2).toUpperCase()}</span>
                        {match && (
                          <motion.span
                            className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-content shadow-lg"
                            animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2.2, repeat: Infinity }}
                          >
                            <SparklesIcon className="size-3" aria-hidden="true" />Perfect match
                          </motion.span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-4 p-5 pt-0">
                        <div className="-mt-10 flex items-end gap-3">
                          <Avatar src={user.profilePic} alt={user.fullName} className="size-20 rounded-3xl object-cover ring-4 ring-base-100" />
                          <div className="min-w-0 pb-1">
                            <h3 className="truncate text-xl font-bold">{user.fullName}</h3>
                            {user.location && (
                              <p className="flex items-center gap-1 truncate text-xs opacity-60">
                                <MapPinIcon className="size-3" aria-hidden="true" />{user.location}
                              </p>
                            )}
                          </div>
                        </div>
                        <LangBridge native={user.nativeLanguage} learning={user.learningLanguage} className="flex-wrap" />
                        {user.bio && <p className="text-sm opacity-75">{user.bio}</p>}

                        <div className="mt-auto">
                          <AnimatePresence mode="wait" initial={false}>
                            {sentRequestId ? (
                              <motion.div key="sent" className="flex gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                                <span className="btn btn-disabled flex-1 gap-2 !bg-success/15 !text-success" aria-disabled="true">
                                  <CheckIcon className="size-4" aria-hidden="true" />
                                  Request Sent
                                </span>
                                <button className="btn btn-ghost gap-1" onClick={() => cancelRequest.mutate(sentRequestId)} disabled={cancelRequest.isPending}>
                                  <XIcon className="size-4" aria-hidden="true" />Cancel Request
                                </button>
                              </motion.div>
                            ) : (
                              <motion.button
                                key="send"
                                whileTap={{ scale: 0.95 }}
                                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                className="btn btn-primary w-full gap-2"
                                onClick={(e) => { burst(e.currentTarget); sendRequest.mutate(user._id); }}
                                disabled={sendingTo === user._id}
                              >
                                <UserPlusIcon className="size-4" aria-hidden="true" />
                                Send Friend Request
                              </motion.button>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

const SkeletonGrid = () => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-56 rounded-box bg-[linear-gradient(90deg,oklch(var(--b2)),oklch(var(--b3)),oklch(var(--b2)))] bg-[length:200%_100%] animate-shimmer" />
    ))}
  </div>
);

export default HomePage;
