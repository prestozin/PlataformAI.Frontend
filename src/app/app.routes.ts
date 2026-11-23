import { Routes } from '@angular/router';

import { Chat } from '@features/chat/pages/chat/chat';

export const routes: Routes = [
    {
        path: '',
        component: Chat
    },
    {
        path: '**',
        redirectTo: ''
    }
];
