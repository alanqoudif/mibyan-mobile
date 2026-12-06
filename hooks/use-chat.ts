import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard } from "react-native";
import { useFocusEffect } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { processSyncQueue, syncConversation } from "@/lib/chat-sync";
import {
  createConversationId,
  createLocalId,
  deleteLocalMessage,
  enqueueSync,
  getLocalConversations,
  getLocalMessages,
  replaceLocalMessages,
  saveLocalConversation,
  saveLocalMessage,
  titleFromInput,
} from "@/lib/chat-storage";
import { registerAttachmentHandler } from "@/lib/chat-attachment";
import { conversationListKey } from "@/lib/query-keys";
import { getModelPreference, type ModelPreference } from "@/lib/preferences";
import { impact, notifySuccess } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import {
  getApiErrorCode,
  isAbortError,
  regenerateMessage,
  stopGeneration as stopAiGeneration,
  streamMessage,
} from "@/services/ai";
import { supabase } from "@/lib/supabase";
import type { Conversation, Message } from "@/types/models";
import type { TextInput } from "react-native";

export type ChatGenerationState = "idle" | "thinking" | "streaming" | "error";

function formatChatError(
  error: unknown,
  t: (key: "sessionExpired" | "genericError" | "networkError" | "rateLimitError" | "timeoutError") => string,
) {
  if (error instanceof Error && error.message === t("sessionExpired")) {
    return t("sessionExpired");
  }

  const code = getApiErrorCode(error);
  switch (code) {
    case "auth":
      return t("sessionExpired");
    case "rate_limit":
      return t("rateLimitError");
    case "timeout":
      return t("timeoutError");
    case "network":
      return t("networkError");
    default:
      return t("genericError");
  }
}

export function useChat(conversationId?: string, initialPrompt?: string) {
  const { session, user, isGuest } = useAuth();
  const { showToast } = useToast();
  const { t, locale } = useLocale();
  const queryClient = useQueryClient();
  const inputRef = useRef<TextInput>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sendLockRef = useRef(false);
  // The error handler runs with the options of the render that called mutate, where the
  // streaming ids were still unset; refs give it the ids of the generation that failed.
  const generationRef = useRef<{ assistantId: string; conversationId: string } | null>(null);

  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const [activeConversationId, setActiveConversationId] = useState(conversationId);
  const [generationState, setGenerationState] = useState<ChatGenerationState>("idle");
  const [streamingLabel, setStreamingLabel] = useState(t("thinking"));
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [failedAssistantId, setFailedAssistantId] = useState<string | null>(null);
  const [failedErrorMessage, setFailedErrorMessage] = useState<string | null>(null);
  const [modelName, setModelName] = useState(t("modelDefault"));
  const [selectedModel, setSelectedModel] = useState<ModelPreference>("default");
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const resolvedConversationId = conversationId ?? activeConversationId;

  const streaming = generationState === "thinking" || generationState === "streaming";

  const refreshModelName = useCallback(() => {
    void getModelPreference().then((model) => {
      setSelectedModel(model);
      const label =
        model === "fast" ? t("modelFast") : model === "deep" ? t("modelDeep") : t("modelDefault");
      setModelName(label);
    });
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      refreshModelName();
    }, [refreshModelName]),
  );

  const conversationQuery = useQuery({
    enabled: Boolean(resolvedConversationId) && !isGuest,
    queryKey: ["conversation", resolvedConversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("id", resolvedConversationId)
        .single();
      if (error) throw error;
      return data as Conversation;
    },
  });

  const messagesQuery = useQuery({
    enabled: Boolean(resolvedConversationId),
    queryKey: ["messages", resolvedConversationId, isGuest],
    queryFn: async () => getLocalMessages(resolvedConversationId!),
  });

  useEffect(() => {
    if (conversationId) {
      setActiveConversationId(conversationId);
      setLocalMessages([]);
      setFailedAssistantId(null);
      setFailedErrorMessage(null);
      setGenerationState("idle");
    }
  }, [conversationId]);

  useEffect(() => {
    return registerAttachmentHandler((text) => {
      setInput((current) => `${current}${current ? "\n" : ""}${text}`);
      setTimeout(() => inputRef.current?.focus(), 100);
    });
  }, []);

  useEffect(() => {
    if (!isGuest && session) {
      void processSyncQueue(user?.id);
    }
  }, [isGuest, session, user?.id]);

  const messages = useMemo(() => {
    const remote = messagesQuery.data ?? [];
    const remoteIds = new Set(remote.map((m) => m.id));
    const pending = localMessages.filter((m) => !remoteIds.has(m.id));
    return [...remote, ...pending];
  }, [localMessages, messagesQuery.data]);

  const resetGeneration = useCallback(() => {
    setGenerationState("idle");
    setStreamingMessageId(null);
    setStreamingLabel(t("thinking"));
    abortRef.current = null;
    sendLockRef.current = false;
  }, [t]);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    stopAiGeneration();
    resetGeneration();
    showToast(t("stopped"));
  }, [resetGeneration, showToast, t]);

  const runGeneration = useCallback(
    async ({
      prompt,
      regenerate = false,
      existingConversationId,
    }: {
      prompt: string;
      regenerate?: boolean;
      existingConversationId?: string;
    }) => {
      const token = session?.access_token;
      if (!isGuest && !token) throw new Error(t("sessionExpired"));

      let currentId = existingConversationId ?? activeConversationId;
      const now = new Date().toISOString();
      let newTitle: string | undefined;

      if (!currentId) {
        currentId = createConversationId();
        newTitle = titleFromInput(prompt);
        const conversation: Conversation = {
          id: currentId,
          title: newTitle,
          created_at: now,
          updated_at: now,
          user_id: user?.id,
        };
        await saveLocalConversation(conversation);
        if (!isGuest) {
          try {
            await syncConversation(conversation, user?.id);
          } catch {
            await enqueueSync({ type: "conversation", conversation });
          }
        }
        setActiveConversationId(currentId);
        void queryClient.invalidateQueries({ queryKey: conversationListKey });
      }

      let historyMessages = messages;

      if (regenerate) {
        const lastAssistant = [...historyMessages].reverse().find((m) => m.role === "assistant");
        if (lastAssistant) {
          historyMessages = historyMessages.filter((m) => m.id !== lastAssistant.id);
          await replaceLocalMessages(currentId, historyMessages);
          setLocalMessages((items) => items.filter((m) => m.id !== lastAssistant.id));
        }
      }

      const userMessage: Message = regenerate
        ? ([...historyMessages].reverse().find((m) => m.role === "user") as Message)
        : {
            id: createLocalId("user"),
            conversation_id: currentId,
            role: "user",
            content: prompt,
            created_at: now,
          };

      if (!userMessage) throw new Error("Missing user message");

      if (!regenerate) {
        await saveLocalMessage(userMessage);
        if (!isGuest) {
          await enqueueSync({ type: "message", message: userMessage, userId: user?.id });
        }
      }

      const assistantMessage: Message = {
        id: createLocalId("assistant"),
        conversation_id: currentId,
        role: "assistant",
        content: "",
        created_at: new Date().toISOString(),
      };

      if (!regenerate) {
        setLocalMessages((items) => [...items, userMessage, assistantMessage]);
      } else {
        setLocalMessages((items) => [...items, assistantMessage]);
      }

      setLastPrompt(prompt);
      setFailedAssistantId(null);
      setFailedErrorMessage(null);
      setGenerationState("thinking");
      setStreamingLabel(t("thinking"));
      setStreamingMessageId(assistantMessage.id);
      generationRef.current = { assistantId: assistantMessage.id, conversationId: currentId };

      abortRef.current = new AbortController();
      let assistantText = "";

      const history = [...historyMessages, ...(regenerate ? [] : [userMessage])].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const streamFn = regenerate ? regenerateMessage : streamMessage;
      const modelPreference = await getModelPreference();
      setSelectedModel(modelPreference);

      await streamFn({
        messages: history,
        conversationId: currentId,
        token,
        userId: user?.id,
        locale,
        selectedModel: modelPreference,
        signal: abortRef.current.signal,
        onStatus: (label) => {
          setGenerationState("thinking");
          setStreamingLabel(label);
        },
        onText: (text) => {
          assistantText = text;
          setGenerationState("streaming");
          setStreamingLabel(t("typing"));
          setLocalMessages((items) =>
            items.map((message) =>
              message.id === assistantMessage.id ? { ...message, content: assistantText } : message,
            ),
          );
        },
      });

      const finalAssistant = { ...assistantMessage, content: assistantText };
      await saveLocalMessage(finalAssistant);
      if (!isGuest) {
        await enqueueSync({ type: "message", message: finalAssistant, userId: user?.id });
        await enqueueSync({ type: "touch", conversationId: currentId, title: newTitle });
        void processSyncQueue(user?.id);
      }

      const localConversations = await getLocalConversations();
      const existingConversation = localConversations.find((item) => item.id === currentId);

      await saveLocalConversation({
        id: currentId,
        title:
          newTitle ??
          conversationQuery.data?.title ??
          existingConversation?.title ??
          titleFromInput(prompt),
        created_at: existingConversation?.created_at ?? now,
        updated_at: new Date().toISOString(),
        user_id: user?.id,
      });

      return { conversationId: currentId };
    },
    [
      activeConversationId,
      conversationQuery.data?.title,
      isGuest,
      locale,
      messages,
      queryClient,
      session?.access_token,
      t,
      user?.id,
    ],
  );

  const sendMutation = useMutation({
    mutationFn: (prompt: string) => runGeneration({ prompt }),
    onSuccess: async ({ conversationId: id }) => {
      resetGeneration();
      notifySuccess();
      await queryClient.invalidateQueries({ queryKey: ["messages", id] });
      await queryClient.invalidateQueries({ queryKey: ["conversation", id] });
      await queryClient.invalidateQueries({ queryKey: conversationListKey });
      inputRef.current?.focus();
    },
    onError: async (error, prompt) => {
      if (isAbortError(error)) {
        resetGeneration();
        return;
      }

      const failed = generationRef.current;
      resetGeneration();
      setFailedAssistantId(failed?.assistantId ?? null);
      setFailedErrorMessage(formatChatError(error, t));
      setLastPrompt(prompt);

      if (failed) {
        setLocalMessages((items) =>
          items.map((message) =>
            message.id === failed.assistantId
              ? { ...message, content: "", metadata: { error: true } }
              : message,
          ),
        );
        await deleteLocalMessage(failed.assistantId, failed.conversationId).catch(() => {});
      }

      showToast(formatChatError(error, t));
      inputRef.current?.focus();
    },
  });

  const regenerateMutation = useMutation({
    mutationFn: (message: Message) => {
      const previousUser = [...messages]
        .reverse()
        .find((item) => item.role === "user" && item.created_at <= message.created_at);
      if (!previousUser) throw new Error("Missing user message");
      return runGeneration({
        prompt: previousUser.content,
        regenerate: true,
        existingConversationId: activeConversationId ?? conversationId,
      });
    },
    onSuccess: async () => {
      resetGeneration();
      if (activeConversationId) {
        await queryClient.invalidateQueries({ queryKey: ["messages", activeConversationId] });
        await queryClient.invalidateQueries({ queryKey: conversationListKey });
      }
    },
    onError: (error) => {
      if (isAbortError(error)) {
        resetGeneration();
        return;
      }
      resetGeneration();
      showToast(formatChatError(error, t));
    },
  });

  const handleSend = useCallback(
    (value = input) => {
      const prompt = value.trim();
      if (!prompt || sendMutation.isPending || regenerateMutation.isPending || streaming || sendLockRef.current) {
        return;
      }

      sendLockRef.current = true;
      impact();
      setInput("");
      Keyboard.dismiss();
      sendMutation.mutate(prompt, {
        onSettled: () => {
          sendLockRef.current = false;
        },
      });
      setTimeout(() => inputRef.current?.focus(), 120);
    },
    [input, regenerateMutation.isPending, sendMutation, streaming],
  );

  const handleRetry = useCallback(() => {
    if (!lastPrompt || streaming) return;
    handleSend(lastPrompt);
  }, [handleSend, lastPrompt, streaming]);

  const handleRegenerate = useCallback(
    (message: Message) => {
      if (streaming || regenerateMutation.isPending) return;
      impact();
      regenerateMutation.mutate(message);
    },
    [regenerateMutation, streaming],
  );

  const loading = Boolean(resolvedConversationId) && messagesQuery.isLoading && messages.length === 0;

  const initialPromptSent = useRef(false);
  useEffect(() => {
    if (
      initialPrompt &&
      !resolvedConversationId &&
      !initialPromptSent.current &&
      !loading &&
      messages.length === 0
    ) {
      initialPromptSent.current = true;
      handleSend(initialPrompt);
    }
  }, [initialPrompt, resolvedConversationId, loading, messages.length, handleSend]);

  return {
    input,
    setInput,
    inputRef,
    messages,
    streaming,
    generationState,
    streamingLabel,
    streamingMessageId,
    failedAssistantId,
    failedErrorMessage,
    loading,
    isEmpty: messages.length === 0,
    activeConversationId,
    modelName,
    selectedModel,
    refreshModelName,
    handleSend,
    handleRetry,
    handleRegenerate,
    stopGenerating,
    messagesQuery,
    sendMutation,
    regenerateMutation,
  };
}
