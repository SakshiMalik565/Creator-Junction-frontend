import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	conversations: [],
	messages: [],
	loading: false,
	currentConversation: null,
	typingUser: null,
	onlineUser: null
};

const chatSlice = createSlice({
	name: "chat",
	initialState,
	reducers: {
		setConversations: (state, action) => {
			state.conversations = action.payload;
		},
		upsertConversation: (state, action) => {
			const conversation = action.payload;
			const conversationId = conversation?._id || conversation?.id;
			if (!conversationId) return;

			const index = state.conversations.findIndex(
				(item) => (item._id || item.id) === conversationId
			);

			if (index >= 0) {
				state.conversations[index] = {
					...state.conversations[index],
					...conversation
				};
			} else {
				state.conversations.unshift(conversation);
			}
		},
        setCurrentConversation: (state, action) => {
            state.currentConversation = action.payload;
        },
        setTypingUser: (state, action) => {
            state.typingUser = action.payload;
        },
        setOnlineUser: (state, action) => {
            state.onlineUser = action.payload;
        },
		setMessages: (state, action) => {
			state.messages = action.payload.map((message) => ({
				status: message.status || "sent",
				...message
			}));
		},
		addMessage: (state, action) => {
			state.messages.push({
				status: action.payload?.status || "sent",
				...action.payload
			});
		},
		addMessageOptimistic: (state, action) => {
			const message = action.payload;
			if (!message?.clientId) {
				state.messages.push({ status: "sending", ...message });
				return;
			}

			const exists = state.messages.some(
				(item) => item.clientId === message.clientId
			);
			if (!exists) {
				state.messages.push({ status: "sending", ...message });
			}
		},
		reconcileMessage: (state, action) => {
			const { clientId, message } = action.payload || {};
			if (!clientId || !message) return;

			const index = state.messages.findIndex(
				(item) => item.clientId === clientId
			);
			if (index >= 0) {
				state.messages[index] = {
					...state.messages[index],
					...message,
					status: message.status || "sent"
				};
			}
		},
		addMessageIfNew: (state, action) => {
			const message = action.payload;
			const messageId = message?._id || message?.id;
			const exists = state.messages.some(
				(item) => (item._id || item.id) === messageId
			);
			if (!exists) {
				state.messages.push({ status: message?.status || "sent", ...message });
			}
		},
		updateMessageStatus: (state, action) => {
			const { clientId, status } = action.payload || {};
			if (!clientId) return;
			const index = state.messages.findIndex(
				(item) => item.clientId === clientId
			);
			if (index >= 0) {
				state.messages[index].status = status;
			}
		},
		updateConversationPreview: (state, action) => {
			const { conversationId, lastMessage, updatedAt } = action.payload || {};
			if (!conversationId) return;
			const index = state.conversations.findIndex(
				(item) => (item._id || item.id) === conversationId
			);
			if (index >= 0) {
				state.conversations[index] = {
					...state.conversations[index],
					lastMessage,
					updatedAt: updatedAt || new Date().toISOString()
				};
			}
		},
		setChatLoading: (state, action) => {
			state.loading = action.payload;
		}
	}
});

export const {
	setConversations,
	upsertConversation,
	setMessages,
	addMessage,
	addMessageIfNew,
	addMessageOptimistic,
	reconcileMessage,
	updateMessageStatus,
	updateConversationPreview,
	setChatLoading,
    setCurrentConversation,
    setTypingUser,
    setOnlineUser
} = chatSlice.actions;

export default chatSlice.reducer;
