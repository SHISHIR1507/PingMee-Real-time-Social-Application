import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import toast from "react-hot-toast";
import {deleteFriendRequest,getOutgoingFriendReqs,getRecommendedUsers,getUserFriends,sendFriendRequest } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { Link } from "react-router";
import { CheckCircleIcon, MapPinIcon, UserPlusIcon, UsersIcon } from "lucide-react";



import FriendCard from "../components/FriendCard";
import Avatar from "../components/Avatar";
import LanguageFlag from "../components/LanguageFlag";
import NoFriendsFound from "../components/NoFriendsFound";

const capitalize = (str) => {
  if (!str || typeof str !== 'string') return str || '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};
const HomePage = () => {
  const queryClient = useQueryClient();

  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });

  const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getRecommendedUsers,
  });

  const { data: outgoingFriendReqs } = useQuery({
    queryKey: ["outgoingFriendReqs"],
    queryFn: getOutgoingFriendReqs,
  });

  const refreshOutgoing = () => queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
  const showError = (error) => toast.error(getErrorMessage(error));

  const sendRequest = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: refreshOutgoing,
    onError: showError,
  });

  const cancelRequest = useMutation({
    mutationFn: deleteFriendRequest,
    onSuccess: refreshOutgoing,
    onError: showError,
  });

  // recipient id -> request id, recomputed whenever the outgoing list changes.
  const outgoingRequestByUser = useMemo(
    () => new Map((outgoingFriendReqs || []).map((req) => [req.recipient._id, req._id])),
    [outgoingFriendReqs]
  );
  const sendingTo = sendRequest.isPending ? sendRequest.variables : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Friends</h2>
          <Link to="/notifications" className="btn btn-outline btn-sm">
            <UsersIcon className="mr-2 size-4" />
            Friend Requests
          </Link>
        </div>

        {loadingFriends ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {friends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        )}

        <section>
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Meet New People</h2>
                <p className="opacity-70">
                  Discover perfect language exchange partners based on your profile
                </p>
              </div>
            </div>
          </div>

          {loadingUsers ? (
            <div className="flex justify-center py-12">
              <span className="loading loading-spinner loading-lg" />
            </div>
          ) : recommendedUsers.length === 0 ? (
            <div className="card bg-base-200 p-6 text-center">
              <h3 className="font-semibold text-lg mb-2">No recommendations available</h3>
              <p className="text-base-content opacity-70">
                Check back later for new people worldwide!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedUsers.map((user) => {
                const sentRequestId = outgoingRequestByUser.get(user._id);
                const hasRequestBeenSent = Boolean(sentRequestId);

                return (
                  <div
                    key={user._id}
                    className="card bg-base-200 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="card-body p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="avatar size-16 rounded-full">
                          <Avatar src={user.profilePic} alt={user.fullName} />
                        </div>

                        <div>
                          <h3 className="font-semibold text-lg">{user.fullName}</h3>
                          {user.location && (
                            <div className="flex items-center text-xs opacity-70 mt-1">
                              <MapPinIcon className="size-3 mr-1" />
                              {user.location}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="badge badge-secondary">
                          <LanguageFlag language={user.nativeLanguage} />
                          Native: {capitalize(user.nativeLanguage)}
                        </span>
                        <span className="badge badge-outline">
                          <LanguageFlag language={user.learningLanguage} />
                          Learning: {capitalize(user.learningLanguage)}
                        </span>
                      </div>

                      {user.bio && <p className="text-sm opacity-70">{user.bio}</p>}

                      {/* Action buttons */}
                      {hasRequestBeenSent ? (
                        <div className="flex gap-2 mt-2">
                          <button className="btn btn-disabled flex-1" disabled>
                            <CheckCircleIcon className="size-4 mr-2" />
                            Request Sent
                          </button>
                          <button
                            className="btn btn-ghost"
                            onClick={() => cancelRequest.mutate(sentRequestId)}
                            disabled={cancelRequest.isPending}
                          >
                            Cancel Request
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-primary w-full mt-2"
                          onClick={() => sendRequest.mutate(user._id)}
                          disabled={sendingTo === user._id}
                        >
                          <UserPlusIcon className="size-4 mr-2" />
                          Send Friend Request
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HomePage;