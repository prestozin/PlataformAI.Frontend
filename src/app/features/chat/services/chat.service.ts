import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import {
    ChatDetails,
    ChatSummary,
    CreateChatRequest,
    SendChatMessageRequest,
    UpdateChatTitleRequest
} from '@features/chat/models/chat.models';
import { ResultResponse } from '@shared/models/response.models';

@Injectable({
    providedIn: 'root'
})
export class ChatService {

    private readonly httpClient = inject(HttpClient);
    private readonly chatsUrl = `${environment.apiUrl}/users/${environment.userId}/chats`;

    getChats(): Observable<ResultResponse<ChatSummary[]>> {
        return this.httpClient.get<ResultResponse<ChatSummary[]>>(this.chatsUrl);
    }

    createChat(request: CreateChatRequest): Observable<ResultResponse<ChatDetails>> {
        return this.httpClient.post<ResultResponse<ChatDetails>>(this.chatsUrl, request);
    }

    getChat(chatId: string): Observable<ResultResponse<ChatDetails>> {
        return this.httpClient.get<ResultResponse<ChatDetails>>(`${this.chatsUrl}/${chatId}`);
    }

    updateChatTitle(chatId: string, request: UpdateChatTitleRequest): Observable<ResultResponse<ChatDetails>> {
        return this.httpClient.patch<ResultResponse<ChatDetails>>(`${this.chatsUrl}/${chatId}`, request);
    }

    deleteChat(chatId: string): Observable<ResultResponse<boolean>> {
        return this.httpClient.delete<ResultResponse<boolean>>(`${this.chatsUrl}/${chatId}`);
    }

    sendMessage(chatId: string, request: SendChatMessageRequest): Observable<ResultResponse<unknown>> {
        return this.httpClient.post<ResultResponse<unknown>>(
            `${this.chatsUrl}/${chatId}/messages`,
            request
        );
    }
}
