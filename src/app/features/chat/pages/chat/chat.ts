import { HttpErrorResponse } from '@angular/common/http';
import {
    ChangeDetectorRef,
    Component,
    ElementRef,
    inject,
    ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { environment } from '@env/environment';
import { ChatService } from '@features/chat/services/chat.service';

@Component({
    selector: 'app-chat',
    imports: [FormsModule],
    templateUrl: './chat.html',
    styleUrl: './chat.scss'
})
export class Chat {

    private readonly chatService = inject(ChatService);
    private readonly changeDetector = inject(ChangeDetectorRef);

    @ViewChild('questionInput')
    private questionInput?: ElementRef<HTMLTextAreaElement>;

    question = '';
    submittedQuestion = '';
    answer = '';
    errorMessage = '';
    isLoading = false;

    get isAgentConfigured(): boolean {
        return this.isValidGuid(environment.agentId);
    }

    sendMessage(): void {
        const message = this.question.trim();

        if (!message || this.isLoading)
            return;

        if (!this.isAgentConfigured) {
            this.errorMessage = 'Configure o Agent ID em src/environments/environment.development.ts para começar.';
            return;
        }

        this.submittedQuestion = message;
        this.answer = '';
        this.errorMessage = '';
        this.question = '';
        this.isLoading = true;

        this.chatService.sendMessage({
            agentId: environment.agentId,
            message
        }).pipe(
            finalize(() => {
                this.isLoading = false;
                this.changeDetector.markForCheck();
            })
        ).subscribe({
            next: response => {
                if (!response.isSuccess) {
                    this.errorMessage =
                        response.message ||
                        response.errors?.join(' ') ||
                        'Não foi possível obter uma resposta.';

                    this.changeDetector.markForCheck();
                    return;
                }

                this.answer =
                    response.data?.trim() ||
                    response.message?.trim() ||
                    'A API não retornou conteúdo.';

                this.changeDetector.markForCheck();
            },

            error: (error: HttpErrorResponse) => {
                this.errorMessage = this.getErrorMessage(error);
                this.changeDetector.markForCheck();
            }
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
        this.questionInput?.nativeElement.focus();
    }

    private getErrorMessage(error: HttpErrorResponse): string {
        if (error.status === 0)
            return 'Não foi possível conectar à API. Verifique se o PlataformAI está em execução.';

        const apiMessage = error.error?.message as string | undefined;

        if (apiMessage)
            return apiMessage;

        if (error.status === 404)
            return 'Agente não encontrado. Confira o Agent ID configurado.';

        return `Ocorreu um erro ao consultar a API (HTTP ${error.status}).`;
    }

    private isValidGuid(value: string): boolean {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
    }
}