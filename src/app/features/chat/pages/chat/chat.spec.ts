import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { Chat } from './chat';

// Basic rendering test; HTTP behavior is covered by ChatService tests.
describe('Chat', () => {
    let fixture: ComponentFixture<Chat>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Chat],
            providers: [provideHttpClient()]
        }).compileComponents();

        fixture = TestBed.createComponent(Chat);
        fixture.detectChanges();
    });

    it('should show the welcome message and question field', () => {
        const element: HTMLElement = fixture.nativeElement;

        expect(element.querySelector('h1')?.textContent).toContain('Como posso ajudar?');
        expect(element.querySelector('textarea[aria-label="Digite sua pergunta"]')).not.toBeNull();
    });
});
