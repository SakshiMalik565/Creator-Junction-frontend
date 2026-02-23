import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  addMessageIfNew,
  addMessageOptimistic,
  reconcileMessage,
  updateConversationPreview,
  updateMessageStatus,
  setConversations,
  setMessages
} from "../store/slices/chatSlice";
import { useAuth } from "../context/authContext";
import socket from "../utils/socket";

const ChatPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user: contextUser } = useAuth();
  const reduxUser = useSelector((state) => state.auth.user);
  const user = contextUser || reduxUser;
  const userId = user?.id || user?._id;
  const messages = useSelector((state) => state.chat.messages);
  const conversations = useSelector((state) => state.chat.conversations);

  const [text, setText] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);

  const activeConversation = useMemo(() => {
    return conversations.find((item) => item._id === id || item.id === id) || null;
  }, [conversations, id]);

  const receiverId = useMemo(() => {
    if (!activeConversation || !userId) return null;

    const members =
      activeConversation.members || activeConversation.participants || [];
    const memberIds = members.map((member) =>
      typeof member === "object" ? member._id || member.id : member
    );

    return memberIds.find((memberId) => memberId && memberId !== userId) || null;
  }, [activeConversation, userId]);

  useEffect(() => {
    if (userId) {
      socket.emit("register", userId);
    }
  }, [userId]);

  useEffect(() => {
    const fetchConversations = async () => {
      if (!userId || conversations.length > 0) return;
      socket.emit("fetch_conversations", { userId });
    };

    fetchConversations();
  }, [userId, conversations.length, dispatch]);

  useEffect(() => {
    if (!id) return;
    setLoadingMessages(true);
    socket.emit("fetch_messages", { conversationId: id });
  }, [id, dispatch]);

  useEffect(() => {
    if (!loadingMessages) return undefined;
    const timeoutId = setTimeout(() => {
      setLoadingMessages(false);
    }, 5000);
    return () => clearTimeout(timeoutId);
  }, [loadingMessages]);

  useEffect(() => {
    const handleConversations = (payload) => {
      if (Array.isArray(payload)) {
        dispatch(setConversations(payload));
      }
    };

    const handleMessages = (payload) => {
      if (Array.isArray(payload)) {
        dispatch(setMessages(payload));
      }
      setLoadingMessages(false);
    };

    const handleMessageReceived = (message) => {
      if (!message) return;
      dispatch(addMessageIfNew(message));
      dispatch(
        updateConversationPreview({
          conversationId: message.conversation,
          lastMessage: message.text || message.content,
          updatedAt: message.createdAt
        })
      );
    };

    const handleMessageSent = (message) => {
      if (!message) return;
      if (message.clientId) {
        dispatch(reconcileMessage({ clientId: message.clientId, message }));
      }
      dispatch(addMessageIfNew(message));
      dispatch(
        updateConversationPreview({
          conversationId: message.conversation,
          lastMessage: message.text || message.content,
          updatedAt: message.createdAt
        })
      );
    };

    const handleTyping = (payload) => {
      const senderId = payload?.senderId;
      if (senderId?.toString() === receiverId?.toString()) {
        setIsTyping(true);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
        }, 1200);
      }
    };

    socket.on("conversations", handleConversations);
    socket.on("messages", handleMessages);
    socket.on("message_received", handleMessageReceived);
    socket.on("message_sent", handleMessageSent);
    socket.on("typing", handleTyping);

    return () => {
      socket.off("conversations", handleConversations);
      socket.off("messages", handleMessages);
      socket.off("message_received", handleMessageReceived);
      socket.off("message_sent", handleMessageSent);
      socket.off("typing", handleTyping);
    };
  }, [dispatch, receiverId]);

  const handleSendMessage = async () => {
    if (!text.trim() || !userId || !receiverId || sending) return;

    const clientId = crypto.randomUUID();
    const optimisticMessage = {
      _id: clientId,
      clientId,
      conversation: id,
      sender: userId,
      receiver: receiverId,
      text,
      status: "sending",
      createdAt: new Date().toISOString()
    };

    dispatch(addMessageOptimistic(optimisticMessage));
    dispatch(
      updateConversationPreview({
        conversationId: id,
        lastMessage: text,
        updatedAt: optimisticMessage.createdAt
      })
    );
    setText("");
    setSending(true);

    try {
      socket.emit("send_message", {
        conversationId: id,
        senderId: userId,
        receiverId,
        text,
        clientId
      });
    } catch (error) {
      dispatch(updateMessageStatus({ clientId, status: "failed" }));
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, [messages]);

  const conversationMeta = useMemo(() => {
    if (activeConversation?.participant) {
      return {
        name:
          activeConversation.participant?.name ||
          activeConversation.participant?.email ||
          "Conversation",
        email: activeConversation.participant?.email || "",
        avatarSeed:
          (activeConversation.participant?.name ||
            activeConversation.participant?.email ||
            "C")[0]
      };
    }

    const members =
      activeConversation?.members || activeConversation?.participants || [];
    const otherMember = members.find((member) => {
      const idValue =
        typeof member === "object" ? member._id || member.id : member;
      return idValue && idValue !== userId;
    });

    return {
      name: otherMember?.name || otherMember?.email || "Conversation",
      email: otherMember?.email || "",
      avatarSeed: (otherMember?.name || otherMember?.email || "C")[0]
    };
  }, [activeConversation, userId]);

  return (
    <div className="surface-card flex h-[72vh] flex-col overflow-hidden">
      <div className="border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            {conversationMeta.avatarSeed}
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">
              {conversationMeta.name}
            </p>
            {conversationMeta.email && (
              <p className="truncate text-sm text-slate-400">
                {conversationMeta.email}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        {loadingMessages && (
          <p className="text-sm text-slate-500">Loading messages...</p>
        )}
        {messages.map((message) => {
          const isMine = message.sender === userId;
          const status = message.status || "sent";
          return (
            <div
              key={message._id || message.id || message.clientId}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div className="max-w-[78%] sm:max-w-[65%]">
                <div
                  className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
                    isMine
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {message.text || message.content}
                  </p>
                </div>
                {isMine && (
                  <p className="mt-1 text-right text-[11px] text-slate-400">
                    {status === "sending" && "Sending"}
                    {status === "sent" && "Sent"}
                    {status === "delivered" && "Delivered"}
                    {status === "failed" && "Failed"}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {isTyping && (
          <p className="text-xs text-slate-400">Typing...</p>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-200 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (receiverId && userId) {
                socket.emit("typing", {
                  receiverId,
                  senderId: userId
                });
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendMessage();
              }
            }}
            placeholder="Type a message..."
            className="input-field"
          />
          <button
            onClick={handleSendMessage}
            disabled={sending || !text.trim()}
            className="btn btn-primary sm:w-auto"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
