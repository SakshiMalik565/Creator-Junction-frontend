import axiosInstance from "./axiosInstance";

export const getConversations = async () => {
  const res = await axiosInstance.get("/chats");
  return res.data;
};

export const createConversation = async (payload) => {
  const res = await axiosInstance.post("/chats", payload);
  return res.data;
};

export const getMessages = async (conversationId) => {
  const res = await axiosInstance.get(`/chats/${conversationId}/messages`);
  return res.data;
};

export const sendMessage = async (conversationId, payload) => {
  const res = await axiosInstance.post(`/chats/${conversationId}/messages`, payload);
  return res.data;
};
