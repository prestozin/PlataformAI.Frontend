import { HttpErrorResponse } from '@angular/common/http';
import {
    ChangeDetectorRef,
    Component,
    ElementRef,
    inject,
    OnInit,
    ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { environment } from '@env/environment';
import { ChatDetails, ChatSummary } from '@features/chat/models/chat.models';
import { ChatService } from '@features/chat/services/chat.service';

@Component({
    selector: 'app-chat',
    imports: [FormsModule],
    templateUrl: './chat.html',
    styleUrl: './chat.scss'
})
export class Chat implements OnInit {

    private readonly chatService = inject(ChatService);
    private readonly changeDetector = inject(ChangeDetectorRef);

    @ViewChild('questionInput')
    private questionInput?: ElementRef<HTMLTextAreaElement>;

    chats: ChatSummary[] = [];
    activeChat: ChatDetails | null = null;
    question = '';
    errorMessage = '';
    isLoadingChats = false;
    isLoadingChat = false;
    isSending = false;
    isCreatingChat = false;
    isUpdatingTitle = false;
    isEditingTitle = false;
    editedTitle = '';
    sidebarOpen = false;

    get isAgentConfigured(): boolean {
        return this.isValidGuid(environment.agentId);
    }

    get isUserConfigured(): boolean {
        return this.isValidGuid(environment.userId);
    }

    ngOnInit(): void {
        this.loadChats();
    }

    loadChats(): void {
        if (!this.isUserConfigured) {
            this.errorMessage = 'Configure um User ID válido em src/environments/environment.development.ts.';
            return;
        }

        this.isLoadingChats = true;
        this.chatService.getChats().pipe(
            finalize(() => {
                this.isLoadingChats = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess || !response.data) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível carregar suas conversas.');
                    return;
                }

                this.chats = response.data;

                if (this.activeChat) {
                    const updatedActiveChat = this.chats.find(chat => chat.id === this.activeChat?.id);
                    if (!updatedActiveChat)
                        this.activeChat = null;
                    else if (!this.isEditingTitle)
                        this.activeChat.title = updatedActiveChat.title;
                }
                this.errorMessage = '';
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    createChat(): void {
        if (!this.isUserConfigured || !this.isAgentConfigured || this.isCreatingChat)
            return;

        this.errorMessage = '';
        this.isCreatingChat = true;

        this.chatService.createChat({ agentId: environment.agentId }).pipe(
            finalize(() => {
                this.isCreatingChat = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess || !response.data) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível criar uma conversa.');
                    return;
                }

                this.activeChat = response.data;
                this.question = '';
                this.isEditingTitle = false;
                this.sidebarOpen = false;
                this.loadChats();
                this.focusQuestion();
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    selectChat(chat: ChatSummary): void {
        if (this.activeChat?.id === chat.id || this.isLoadingChat)
            return;

        this.isLoadingChat = true;
        this.errorMessage = '';
        this.isEditingTitle = false;
        this.chatService.getChat(chat.id).pipe(
            finalize(() => {
                this.isLoadingChat = false;
                this.sidebarOpen = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess || !response.data) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível abrir esta conversa.');
                    return;
                }

                this.activeChat = response.data;
                this.question = '';
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    sendMessage(): void {
        const message = this.question.trim();

        if (!message || !this.activeChat || this.isSending)
            return;

        this.isSending = true;
        this.errorMessage = '';
        this.question = '';

        this.chatService.sendMessage(this.activeChat.id, { message }).pipe(
            finalize(() => {
                this.isSending = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess) {
                    this.question = message;
                    this.errorMessage = this.getResponseError(response, 'Não foi possível enviar sua mensagem.');
                    return;
                }

                this.refreshActiveChat();
            },
            error: error => {
                this.question = message;
                this.errorMessage = this.getHttpErrorMessage(error);
            }
        });
    }

    openChatForRename(chat: ChatSummary, event: Event): void {
        event.stopPropagation();

        if (this.activeChat?.id === chat.id) {
            this.startEditingTitle();
            return;
        }

        if (this.isLoadingChat)
            return;

        this.isLoadingChat = true;
        this.chatService.getChat(chat.id).pipe(
            finalize(() => {
                this.isLoadingChat = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess || !response.data) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível abrir esta conversa.');
                    return;
                }

                this.activeChat = response.data;
                this.question = '';
                this.sidebarOpen = false;
                this.startEditingTitle();
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    startEditingTitle(): void {
        if (!this.activeChat || this.isUpdatingTitle)
            return;

        this.editedTitle = this.activeChat.title;
        this.isEditingTitle = true;
    }

    cancelEditingTitle(): void {
        this.isEditingTitle = false;
        this.editedTitle = '';
    }

    saveChatTitle(): void {
        const title = this.editedTitle.trim();

        if (!this.activeChat || !title || this.isUpdatingTitle)
            return;

        this.isUpdatingTitle = true;
        this.errorMessage = '';

        this.chatService.updateChatTitle(this.activeChat.id, { title }).pipe(
            finalize(() => {
                this.isUpdatingTitle = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível atualizar o título.');
                    return;
                }

                if (this.activeChat)
                    this.activeChat.title = title;

                this.isEditingTitle = false;
                this.editedTitle = '';
                this.loadChats();
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    deleteChat(chat: ChatSummary, event: Event): void {
        event.stopPropagation();

        if (!confirm(`Excluir a conversa "${chat.title}"?`))
            return;

        this.chatService.deleteChat(chat.id).subscribe({
            next: response => {
                if (!response.isSuccess) {
                    this.errorMessage = this.getResponseError(response, 'Não foi possível excluir a conversa.');
                    return;
                }

                if (this.activeChat?.id === chat.id)
                    this.activeChat = null;

                this.loadChats();
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    onEnter(event: Event): void {
        const keyboardEvent = event as KeyboardEvent;
        if (keyboardEvent.shiftKey)
            return;

        keyboardEvent.preventDefault();
        this.sendMessage();
    }

    focusQuestion(): void {
        setTimeout(() => this.questionInput?.nativeElement.focus());
    }

    toggleSidebar(): void {
        this.sidebarOpen = !this.sidebarOpen;
    }

    trackChat(_index: number, chat: ChatSummary): string {
        return chat.id;
    }

    private refreshActiveChat(): void {
        if (!this.activeChat)
            return;

        const chatId = this.activeChat.id;
        this.chatService.getChat(chatId).subscribe({
            next: response => {
                if (response.isSuccess && response.data)
                    this.activeChat = response.data;
                this.loadChats();
            },
            error: error => this.errorMessage = this.getHttpErrorMessage(error)
        });
    }

    private getResponseError(response: { message: string | null; errors?: string[] | null }, fallback: string): string {
        return response.message || response.errors?.join(' ') || fallback;
    }

    private getHttpErrorMessage(error: HttpErrorResponse): string {
        if (error.status === 0)
            return 'Não foi possível conectar à API. Verifique se o backend está em execução.';

        const apiMessage = error.error?.message as string | undefined;
        return apiMessage || `Ocorreu um erro ao consultar a API (HTTP ${error.status}).`;
    }

    private isValidGuid(value: string): boolean {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
    }
}
