import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken, openChatChannel } from "../lib/api";

import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";

import ChatLoader from "../components/ChatLoader";
import CallButton from "../components/CallButton";
import Ghost from "../components/fx/Ghost";
import { useThemeStore } from "../store/useThemeStore";
import { DARK_THEMES } from "../constants";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const ChatPage = () => {
  const { id: targetUserId } = useParams();

  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const { authUser } = useAuthUser();
  const { theme } = useThemeStore();
  const chatTheme = DARK_THEMES.has(theme) ? "str-chat__theme-dark" : "str-chat__theme-light";

  const { data: tokenData, isError: tokenFailed } = useQuery({
    queryKey: ["streamToken", authUser?._id],
    queryFn: getStreamToken,
    enabled: !!authUser, // this will run only when authUser is available
  });

  const token = tokenData?.token;

  useEffect(() => {
    if (!token || !authUser) return;

    let cancelled = false;
    // A client per page visit, so connecting never collides with an older connection.
    const client = new StreamChat(STREAM_API_KEY);

    const initChat = async () => {
      try {
        // The server only opens a channel between friends.
        const { channelId } = await openChatChannel(targetUserId);
        if (cancelled) return;

        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: authUser.profilePic,
          },
          token
        );
        if (cancelled) return;

        const currChannel = client.channel("messaging", channelId);
        await currChannel.watch();
        if (cancelled) return;

        setChatClient(client);
        setChannel(currChannel);
      } catch (error) {
        if (cancelled) return;
        if (error?.response?.status === 403) {
          setErrorMessage("You can only chat with friends.");
          return;
        }
        console.error("Error initializing chat:", error);
        toast.error("Could not connect to chat. Please try again.");
        setErrorMessage("Could not connect to chat. Please try again.");
      }
    };

    setErrorMessage("");
    initChat();

    return () => {
      cancelled = true;
      client.disconnectUser().catch(() => {});
      setChatClient(null);
      setChannel(null);
    };
  }, [token, authUser, targetUserId]);

  const handleVideoCall = () => {
    if (channel) {
      const callUrl = `${window.location.origin}/call/${channel.id}`;

      channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`,
      });

      toast.success("Video call link sent successfully!");
    }
  };

  if (tokenFailed && !errorMessage) {
    return <ChatError message="Could not connect to chat. Please try again." />;
  }
  if (errorMessage) return <ChatError message={errorMessage} />;
  if (!chatClient || !channel) return <ChatLoader />;

  return (
    <div className="mx-auto h-[calc(100vh-7.5rem)] max-w-6xl px-3 pb-24 pt-4 sm:px-6 lg:h-[calc(100vh-6rem)] lg:pb-6">
      <div className="ring-soft glass relative h-full overflow-hidden rounded-[2rem]" data-lenis-prevent>
        <Chat client={chatClient} theme={chatTheme}>
          <Channel channel={channel}>
            <div className="relative h-full w-full">
              <CallButton handleVideoCall={handleVideoCall} />
              <Window>
                <ChannelHeader />
                <MessageList />
                <MessageInput focus />
              </Window>
            </div>
            <Thread />
          </Channel>
        </Chat>
      </div>
    </div>
  );
};

const ChatError = ({ message }) => (
  <div className="flex h-[calc(100vh-8rem)] flex-col items-center justify-center gap-4 p-4 text-center">
    <Ghost size={110} mood="sad" />
    <p className="font-display text-2xl font-black">{message}</p>
    <Link to="/" className="btn btn-primary">Back home</Link>
  </div>
);

export default ChatPage;
