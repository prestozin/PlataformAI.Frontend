import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import { AgentChatRequest } from '@features/chat/models/chat.models';
import { ResultResponse } from '@shared/models/response.models';

@Injectable({
    providedIn: 'root'
})
export class ChatService {

    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/AgentChat`;

    sendMessage(request: AgentChatRequest): Observable<ResultResponse<string>> {
        return this.httpClient.post<ResultResponse<string>>(
            `${this.apiUrl}/Send`,
            request
        );
    }
}
