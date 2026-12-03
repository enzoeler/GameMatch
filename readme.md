# GameMatch

Plataforma para conectar jogadores amadores, formar equipes e participar de torneios. A interface foi construída com React, TypeScript e Vite.

## Executar localmente

Instale as dependências e inicie o servidor de desenvolvimento:

```powershell
npm.cmd install
npm.cmd run dev
```

Abra o endereço exibido pelo Vite no navegador. Para gerar a versão de produção:

```powershell
npm.cmd run build
```

## Funcionalidades

- Busca de jogadores com filtros por jogo e função.
- Perfil do jogador e preferências salvos no `localStorage`.
- Criação de torneios, inscrições de equipes e perfil sincronizados com Cloud Firestore quando configurado, com fallback local.
- Central de suporte, informações da equipe e layout responsivo.

## Tecnologias

- React e React Router
- TypeScript
- Vite
- CSS
- Firebase Cloud Firestore

## Dados

- **Funcionalidade persistente:** criação de torneios, inscrições de equipes, perfil gamer e favoritos.
- **Onde ficam:** com Firebase configurado, torneios, inscrições e perfil ficam no Cloud Firestore; sem configuração, torneios, inscrições e perfil usam `localStorage` como fallback local. Os favoritos ficam no `localStorage` por meio de `JSON.stringify` e são recuperados com `JSON.parse`.
- **Por que este caminho:** o Firebase permite compartilhar torneios e inscrições entre navegadores e dispositivos em hospedagens estáticas, como o Vercel, sem a necessidade de publicar um servidor Node.js.
- **Acessibilidade:** os botões de favorito informam o estado pela propriedade `aria-pressed` e têm rótulos claros para leitores de tela.
- **Segurança e LGPD:** a aplicação não envia senha, documento, telefone, endereço ou outro dado sensível. No Firestore, o projeto deve usar regras que permitam apenas as operações necessárias e solicitar consentimento caso sejam adicionados dados pessoais.
- **Na UC8:** em um banco de verdade, seriam criadas autenticação, regras de autorização, coleções relacionais, validação no servidor e critérios de privacidade, além de restrições para impedir que usuários alterem inscrições ou torneios de outras pessoas.

### Configurar o Firebase

1. No Console do Firebase, abra as configurações do projeto e copie a configuração do aplicativo Web.
2. Para rodar localmente, preencha as variáveis `VITE_FIREBASE_*` no arquivo `.env` da raiz, usando `.env.example` como modelo. Confirme que `VITE_FIREBASE_PROJECT_ID` é exatamente o ID do mesmo projeto aberto no Console.
3. No Firebase Console, habilite **Authentication → Sign-in method → Anonymous**.
4. Copie as regras de `firestore.rules` para a aba **Rules** do Firestore e publique-as.
5. Se o site estiver no Vercel, abra **Project → Settings → Environment Variables** e cadastre cada variável `VITE_FIREBASE_*` com o valor correspondente da configuração Web do Firebase. Marque os ambientes em que o site é publicado (pelo menos **Production**) e faça um novo deploy; o `.env` local não é enviado ao Vercel.
6. Pare e inicie novamente `npm.cmd run dev` após alterar `.env`; o Vite só carrega essas variáveis na inicialização.
7. No site publicado, crie um torneio/inscrição ou salve o perfil. As coleções `perfis`, `torneios` e `inscricoes` devem aparecer no Firestore após a primeira gravação. Os registros que já estavam apenas no `localStorage` não são enviados automaticamente; é preciso cadastrá-los novamente depois da configuração.

O app usa autenticação anônima e as regras limitam gravações de perfil ao UID autenticado; torneios e inscrições só podem ser criados pelo próprio usuário autenticado. Não substitua essas regras por `allow read, write: if true;`, pois isso permitiria acesso irrestrito ao banco.

## PWA

O projeto inclui manifesto, service worker e cache offline via `vite-plugin-pwa`. Depois de publicar uma nova versão:

```powershell
npm.cmd run build
npm.cmd run preview
```

Abra o endereço HTTPS exibido pelo preview ou pela hospedagem. No Chrome/Edge, use o botão de instalação na barra de endereço. A atualização é aplicada automaticamente quando uma nova versão é publicada.
