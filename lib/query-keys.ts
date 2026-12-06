/**
 * Every list of conversations (the side menu, the dev home) is cached under this root,
 * so one invalidation after a send, regenerate or delete refreshes all of them.
 */
export const conversationListKey = ["conversation-list"] as const;
