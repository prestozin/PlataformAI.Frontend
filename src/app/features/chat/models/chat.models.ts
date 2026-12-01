export interface AgentChatRequest {
    agentId: string;
    message: string;
}

export interface CreateChatRequest {
    agentId: string;
    title?: string | null;
}

export interface UpdateChatTitleRequest {
    title: string;
}

export interface SendChatMessageRequest {
    message: string;
}

export interface ChatSummary {
    id: string;
    agentId: string;
    title: string;
    messageCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface ChatMessage {
    id: string;
    userMessage: string;
    agentMessage: string;
    createdAt: string;
}

export interface ChatDetails {
    id: string;
    userId: string;
    agentId: string;
    title: string;
    messages: ChatMessage[];
    createdAt: string;
    updatedAt: string;
}
