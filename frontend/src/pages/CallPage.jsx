import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { authorizeCall, getStreamToken } from "../lib/api";

import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import toast from "react-hot-toast";
import Ghost from "../components/fx/Ghost";
import PageLoader from "../components/PageLoader";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const Message = ({ children }) => (
  <div data-theme="midnight" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base-100 p-4 text-center text-base-content">
    <Ghost size={110} mood="sad" />
    <p className="max-w-md font-display text-2xl font-black">{children}</p>
    <Link to="/" className="btn btn-primary">Back home</Link>
  </div>
);

const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [joinFailed, setJoinFailed] = useState(false);

  const { authUser, isLoading } = useAuthUser();

  // The server checks that this call is between the user and a friend.
  const { isSuccess: isAuthorized, isError: isForbidden, isLoading: authorizing } = useQuery({
    queryKey: ["callAuth", callId],
    queryFn: () => authorizeCall(callId),
    enabled: !!authUser && !!callId,
    retry: false,
  });

  const { data: tokenData, isError: tokenFailed } = useQuery({
    queryKey: ["streamToken", authUser?._id],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });

  const token = tokenData?.token;

  useEffect(() => {
    if (!token || !authUser || !callId || !isAuthorized) return;

    let cancelled = false;
    const videoClient = new StreamVideoClient({
      apiKey: STREAM_API_KEY,
      user: { id: authUser._id, name: authUser.fullName, image: authUser.profilePic },
      token,
    });
    const callInstance = videoClient.call("default", callId);

    callInstance
      .join({ create: true })
      .then(() => {
        if (cancelled) return;
        setClient(videoClient);
        setCall(callInstance);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Error joining call:", error);
        toast.error("Could not join the call. Please try again.");
        setJoinFailed(true);
      });

    // Release the camera, microphone and connection when the page closes.
    return () => {
      cancelled = true;
      if (callInstance.state?.callingState !== CallingState.LEFT) {
        callInstance.leave().catch(() => {});
      }
      videoClient.disconnectUser().catch(() => {});
      setClient(null);
      setCall(null);
    };
  }, [token, authUser, callId, isAuthorized]);

  if (isForbidden) return <Message>You are not allowed to join this call.</Message>;
  if (tokenFailed || joinFailed) {
    return <Message>Could not initialize call. Please refresh or try again later.</Message>;
  }
  if (isLoading || authorizing || !client || !call) return <PageLoader />;

  return (
    <div data-theme="midnight" className="call-stage relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-base-100 p-4 text-base-content">
      <div className="aurora" aria-hidden="true" />
      <div className="relative z-10 mb-4 flex items-center gap-2 rounded-full bg-error/15 px-4 py-1.5 text-sm font-bold text-error">
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-error" />
          <span className="relative size-2 rounded-full bg-error" />
        </span>
        Live
      </div>
      <div className="relative z-10 w-full max-w-5xl rounded-[2rem] bg-[conic-gradient(from_var(--angle),oklch(var(--p)),oklch(var(--s)),oklch(var(--a)),oklch(var(--p)))] p-[2px] shadow-2xl animate-[ring_8s_linear_infinite]">
        <div className="overflow-hidden rounded-[calc(2rem-2px)] bg-base-200 p-3">
          <StreamVideo client={client}>
            <StreamCall call={call}>
              <CallContent />
            </StreamCall>
          </StreamVideo>
        </div>
      </div>
    </div>
  );
};

const CallContent = () => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();
  const hasLeft = callingState === CallingState.LEFT;

  useEffect(() => {
    if (hasLeft) navigate("/");
  }, [hasLeft, navigate]);

  if (hasLeft) return null;

  return (
    <StreamTheme>
      <SpeakerLayout />
      <CallControls />
    </StreamTheme>
  );
};

export default CallPage;
