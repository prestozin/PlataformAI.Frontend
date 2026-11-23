# PlataformAI Chat (Angular)

Frontend enxuto para conversar com o backend do PlataformAI. A interface contém a área para digitar a pergunta e a área de resposta, com estado de carregamento e mensagens de erro.

## Stack e arquitetura

O projeto segue os padrões estruturais do `TaskManager.Frontend`:

- Angular 22 com componentes standalone.
- Organização por `features`, `shared` e ambientes (`environments`).
- Serviços HTTP dentro da feature que os utiliza.
- Modelos compartilhados de resposta em `shared/models`.
- Ambientes separados para desenvolvimento e produção.
- SCSS, variáveis de tema e alias de imports (`@features`, `@shared`, `@env`).
- Rotas definidas em `app.routes.ts` e providers em `app.config.ts`.
- Testes unitários para o serviço HTTP e a página de chat.

A pasta `core` não foi criada vazia: ela será adicionada quando houver serviços ou recursos transversais ao aplicativo.

## Pré-requisitos

- Node.js 22.12 ou superior.
- npm 10 ou superior.
- Backend PlataformAI em execução.

## Configuração do agente

A API de chat precisa de um `AgentId`. Configure o GUID do agente já cadastrado no PlataformAI em:

`src/environments/environment.development.ts`

```ts
export const environment = {
    production: false,
    apiUrl: '/api',
    agentId: 'COLOQUE-O-GUID-DO-AGENTE-AQUI'
};
```

O GUID também pode ser encontrado pela rota `GET /api/Agents/List` do backend.

Para produção, configure `agentId` em `src/environments/environment.production.ts` e ajuste `apiUrl` para a URL pública da API, caso frontend e backend não compartilhem o mesmo domínio.

## Executar localmente

Por padrão, o proxy Angular encaminha `/api` para `https://localhost:7173`, endereço HTTPS configurado no perfil local do backend PlataformAI.

1. Inicie o backend PlataformAI com o perfil HTTPS.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Execute o frontend:

   ```bash
   npm start
   ```

4. Acesse `http://localhost:4200`.

Se a API estiver em outra porta, altere `proxy.conf.json`.

## Integração com o backend

O serviço `ChatService` chama o endpoint existente:

`POST /api/AgentChat/Send`

Corpo enviado:

```json
{
  "agentId": "GUID-DO-AGENTE",
  "message": "Pergunta digitada pelo usuário"
}
```

O tipo de resposta segue `ResultResponse<string>` do backend.

**Detalhe importante do backend atual:** os métodos `ResultResponse<string>.Success(string)` podem devolver o texto da resposta na propriedade `message`, deixando `data` nulo. Por isso o frontend utiliza `data ?? message` para apresentar tanto o retorno do LLM quanto a mensagem de ausência de contexto relevante.

## Limitação atual: histórico

O endpoint atual recebe somente `AgentId` e `Message`; ele não recebe uma lista de mensagens anteriores nem um identificador de sessão. Portanto, esta primeira versão apresenta uma pergunta e sua resposta por vez. Perguntas novas são enviadas de forma independente: a API não recebe o histórico da conversa.

## Build e testes

```bash
npm run build
npm test
```

## Estrutura principal

```text
src/
  app/
    app.config.ts
    app.routes.ts
    app.ts
    features/
      chat/
        models/
          chat.models.ts
        pages/
          chat/
            chat.ts
            chat.html
            chat.scss
            chat.spec.ts
        services/
          chat.service.ts
          chat.service.spec.ts
    shared/
      models/
        response.models.ts
  environments/
    environment.ts
    environment.development.ts
    environment.production.ts
  styles/
    variables.scss
  main.ts
  styles.scss
```


## Compatibilidade com TypeScript 6

O `baseUrl` foi removido do `tsconfig.json`. Os aliases definidos em `compilerOptions.paths` continuam resolvendo a partir da pasta do próprio `tsconfig.json`, sem a opção depreciada.

O evento de teclado do template é recebido como `Event` e convertido para `KeyboardEvent` dentro do componente, preservando o comportamento de `Enter` para enviar e `Shift + Enter` para inserir uma nova linha.
