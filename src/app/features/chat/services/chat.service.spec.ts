import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ChatService } from './chat.service';
import { environment } from '@env/environment';

describe('ChatService', () => {
    let service: ChatService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ChatService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        });

        service = TestBed.inject(ChatService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should send AgentId and Message to the PlataformAI chat endpoint', () => {
        const request = {
            agentId: '00000000-0000-4000-8000-000000000001',
            message: 'Qual é o conteúdo do documento?'
        };

        service.sendMessage(request).subscribe();

        const httpRequest = httpMock.expectOne(`${environment.apiUrl}/AgentChat/Send`);

        expect(httpRequest.request.method).toBe('POST');
        expect(httpRequest.request.body).toEqual(request);

        httpRequest.flush({
            isSuccess: true,
            message: 'Resposta de teste',
            data: null
        });
    });
});
