import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import socket from "../utils/socket";
import {
  setChatLoading,
  setConversations,
  upsertConversation
} from "../store/slices/chatSlice";

const Inbox = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user: contextUser } = useAuth();
  const reduxUser = useSelector((state) => state.auth.user);
  const user = contextUser || reduxUser;
  const userId = user?.id || user?._id;
  const conversations = useSelector((state) => state.chat.conversations);
  const loading = useSelector((state) => state.chat.loading);
  const [newTarget, setNewTarget] = useState("");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const conversationsRef = useRef(conversations);

  useEffect(() => {
    if (!userId) return;
    socket.emit("register", userId);
    dispatch(setChatLoading(true));
    socket.emit("fetch_conversations", { userId });
  }, [dispatch, userId]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    const handleConversations = (payload) => {
      if (Array.isArray(payload)) {
        dispatch(setConversations(payload));
      }
      dispatch(setChatLoading(false));
    };

    const handleConversationCreated = (conversation) => {
      if (!conversation) return;
      const conversationId = conversation._id || conversation.id;
      if (!conversationId) return;
      dispatch(upsertConversation(conversation));
      dispatch(setChatLoading(false));
      setStarting(false);
      setNewTarget("");
      setStartError("");
      setSelectedId(conversationId);
      navigate(`/chat/${conversationId}`);
    };

    const handleConversationError = (payload) => {
      setStarting(false);
      setStartError(payload?.message || "Failed to start chat");
      dispatch(setChatLoading(false));
    };

    socket.on("conversations", handleConversations);
    socket.on("conversation_created", handleConversationCreated);
    socket.on("conversation_error", handleConversationError);
    return () => {
      socket.off("conversations", handleConversations);
      socket.off("conversation_created", handleConversationCreated);
      socket.off("conversation_error", handleConversationError);
    };
  }, [dispatch, navigate]);

  useEffect(() => {
    if (!loading) return undefined;
    const timeoutId = setTimeout(() => {
      dispatch(setChatLoading(false));
    }, 6000);
    return () => clearTimeout(timeoutId);
  }, [loading, dispatch]);

  const startConversation = async () => {
    const target = newTarget.trim();
    if (!target || !userId) {
      setStartError("Enter a user id or email.");
      return;
    }

    setStartError("");
    setStarting(true);
    socket.emit("create_conversation", {
      senderId: userId,
      recipientId: target,
      recipientEmail: target
    });
  };

  const sortedConversations = useMemo(() => {
    if (!Array.isArray(conversations)) return [];
    return [...conversations].sort((a, b) => {
      const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return bTime - aTime;
    });
  }, [conversations]);

  const getConversationPreview = (conversation) => {
    const lastMessage =
      conversation?.lastMessage ||
      conversation?.last_message ||
      conversation?.latestMessage;

    if (typeof lastMessage === "string") return lastMessage;
    if (lastMessage?.text) return lastMessage.text;
    if (lastMessage?.content) return lastMessage.content;
    return "No messages yet.";
  };

  const getConversationMeta = (conversation) => {
    if (conversation?.participant) {
      return {
        name:
          conversation.participant?.name ||
          conversation.participant?.email ||
          "Direct chat",
        email: conversation.participant?.email || "",
        avatarSeed:
          (conversation.participant?.name ||
            conversation.participant?.email ||
            "C")[0]
      };
    }

    const members = conversation?.members || conversation?.participants || [];
    const otherMember = members.find((member) => {
      const id = typeof member === "object" ? member._id || member.id : member;
      return id && id !== userId;
    });

    return {
      name: otherMember?.name || otherMember?.email || "Direct chat",
      email: otherMember?.email || "",
      avatarSeed: (otherMember?.name || otherMember?.email || "C")[0]
    };
  };

  const formatTimestamp = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-6">
      <div className="section-hero">
        <div>
          <h2 className="section-title">Inbox</h2>
          <p className="section-sub">
            Keep up with active conversations and jump back in.
          </p>
        </div>
        <span className="pill">Messages</span>
      </div>
      <div className="surface-card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-6">
          <p className="text-sm font-semibold text-slate-700">
            Start a new conversation
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={newTarget}
              onChange={(event) => setNewTarget(event.target.value)}
              placeholder="Enter user id or email"
              className="input-field"
            />
            <button
              type="button"
              onClick={startConversation}
              disabled={starting}
              className="btn btn-primary sm:w-auto"
            >
              {starting ? "Starting..." : "Start chat"}
            </button>
          </div>
          {startError && (
            <p className="text-sm text-rose-500 mt-2">{startError}</p>
          )}
        </div>

        <div className="px-4 py-4 sm:px-6">
          {loading && (
            <p className="text-sm text-slate-500">Loading conversations...</p>
          )}

          {!loading && sortedConversations.length === 0 && (
            <div className="text-center py-10">
              <p className="text-lg font-semibold">No conversations yet</p>
              <p className="text-sm text-slate-500 mt-2">
                Start a new conversation to see it appear here.
              </p>
            </div>
          )}

          <div className="space-y-2">
            {sortedConversations.map((conversation) => {
              const conversationId = conversation._id || conversation.id;
              const meta = getConversationMeta(conversation);
              const isActive =
                selectedId === conversationId ||
                location.pathname.includes(`/chat/${conversationId}`);

              return (
                <button
                  key={conversationId}
                  type="button"
                  onClick={() => {
                    setSelectedId(conversationId);
                    navigate(`/chat/${conversationId}`);
                  }}
                  className={`w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition sm:px-5 sm:py-4 ${
                    isActive
                      ? "bg-emerald-50 border-emerald-100"
                      : "bg-white hover:-translate-y-0.5 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {meta.avatarSeed}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {meta.name}
                          </p>
                          {/* {meta.email && (
                            <p className="truncate text-xs text-slate-400">
                              {meta.email}
                            </p> */}
                          {/* )} */}
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatTimestamp(conversation.updatedAt)}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm text-slate-500">
                        {getConversationPreview(conversation)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inbox;
