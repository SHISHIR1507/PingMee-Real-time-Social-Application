import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router";
import { CheckIcon, ClockIcon, MessageCircleIcon, UserCheckIcon, XIcon } from "lucide-react";
import Avatar from "../components/Avatar";
import LangBridge from "../components/LangBridge";
import NoNotificationsFound from "../components/NoNotificationsFound";
import Reveal from "../components/fx/Reveal";
import { burst } from "../components/fx/burst";
import { acceptFriendRequest, deleteFriendRequest, getFriendRequests } from "../lib/api";
import { EASE } from "../lib/motion";

const item = {
  initial: { opacity: 0, x: -24 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
  exit: { opacity: 0, x: 60, scale: 0.95, transition: { duration: 0.35 } },
};

const Section = ({ icon: Icon, title, count, tone, children }) => (
  <section className="space-y-5">
    <h2 className="flex items-center gap-3 font-display text-2xl font-black">
      <span className={`grid size-10 place-items-center rounded-2xl ${tone}`}><Icon className="size-5" aria-hidden="true" /></span>
      {title}
      {count > 0 && <span className="badge badge-accent badge-lg font-bold">{count}</span>}
    </h2>
    <ol className="relative space-y-4 border-l-2 border-dashed border-base-content/10 pl-6 sm:pl-8">{children}</ol>
  </section>
);

const Dot = ({ className }) => (
  <span className={`absolute -left-[calc(1.5rem+7px)] top-8 size-3 rounded-full ring-4 ring-base-100 sm:-left-[calc(2rem+7px)] ${className}`} aria-hidden="true" />
);

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const { data: friendRequests, isLoading } = useQuery({ queryKey: ["friendRequests"], queryFn: getFriendRequests });

  const { mutate: acceptRequestMutation, isPending } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
  });
  const { mutate: declineRequestMutation, isPending: isDeclining } = useMutation({
    mutationFn: deleteFriendRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["friendRequests"] }),
  });

  const incomingRequests = friendRequests?.incomingReqs || [];
  const acceptedRequests = friendRequests?.acceptedReqs || [];

  return (
    <div className="mx-auto max-w-4xl space-y-14 px-4 pt-10 sm:px-6 lg:pt-16">
      <Reveal>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-accent"><span className="size-2 rounded-full bg-accent" />Inbox</p>
        <h1 className="font-display text-5xl font-black leading-none sm:text-7xl">Notifications</h1>
      </Reveal>

      {isLoading ? (
        <div className="flex justify-center py-12"><span className="loading loading-dots loading-lg text-primary"></span></div>
      ) : (
        <>
          {incomingRequests.length > 0 && (
            <Section icon={UserCheckIcon} title="Friend Requests" count={incomingRequests.length} tone="bg-primary text-primary-content">
              <AnimatePresence initial={true}>
                {incomingRequests.map((request) => (
                  <motion.li key={request._id} layout {...item} className="relative">
                    <Dot className="bg-primary" />
                    <div className="ring-soft spotlight flex flex-col gap-4 rounded-3xl bg-base-200 p-5 sm:flex-row sm:items-center">
                      <Avatar src={request.sender.profilePic} alt={request.sender.fullName} className="size-16 rounded-2xl object-cover" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <h3 className="text-lg font-bold">{request.sender.fullName}</h3>
                        <LangBridge native={request.sender.nativeLanguage} learning={request.sender.learningLanguage} className="flex-wrap" />
                      </div>
                      <div className="flex gap-2">
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          className="btn btn-primary gap-1"
                          onClick={(e) => { burst(e.currentTarget, { count: 26 }); acceptRequestMutation(request._id); }}
                          disabled={isPending || isDeclining}
                        >
                          <CheckIcon className="size-4" aria-hidden="true" />Accept
                        </motion.button>
                        <button className="btn btn-ghost gap-1" onClick={() => declineRequestMutation(request._id)} disabled={isPending || isDeclining}>
                          <XIcon className="size-4" aria-hidden="true" />Decline
                        </button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </Section>
          )}

          {acceptedRequests.length > 0 && (
            <Section icon={MessageCircleIcon} title="New Connections" tone="bg-secondary text-secondary-content">
              {acceptedRequests.map((notification) => (
                <motion.li key={notification._id} {...item} className="relative">
                  <Dot className="bg-secondary" />
                  <div className="ring-soft flex items-center gap-4 rounded-3xl bg-base-200 p-5">
                    <Avatar src={notification.recipient.profilePic} alt={notification.recipient.fullName} className="size-12 rounded-2xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold">{notification.recipient.fullName}</h3>
                      <p className="text-sm opacity-80">{notification.recipient.fullName} accepted your friend request</p>
                      <p className="mt-1 flex items-center gap-1 text-xs opacity-60"><ClockIcon className="size-3" aria-hidden="true" />Recently</p>
                    </div>
                    <Link to={`/chat/${notification.recipient._id}`} className="btn btn-sm btn-secondary gap-1">
                      <MessageCircleIcon className="size-3.5" aria-hidden="true" />Say hi
                    </Link>
                  </div>
                </motion.li>
              ))}
            </Section>
          )}

          {incomingRequests.length === 0 && acceptedRequests.length === 0 && <NoNotificationsFound />}
        </>
      )}
    </div>
  );
};

export default NotificationsPage;
