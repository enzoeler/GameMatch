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
- Criação de torneios e inscrições de equipes, também salvos localmente.
- Central de suporte, informações da equipe e layout responsivo.

## Tecnologias

- React e React Router
- TypeScript
- Vite
- CSS
- Firebase Cloud Firestore

## Dados

- **Funcionalidade persistente:** criação de torneios, inscrições de equipes e favoritos.
- **Onde ficam:** com o Firebase configurado, torneios e inscrições ficam no Cloud Firestore; sem configuração, o projeto usa `localStorage` como fallback offline/local. Os favoritos são gravados no `localStorage` por meio de `JSON.stringify` e recuperados com `JSON.parse`.
- **Por que este caminho:** o Firebase permite compartilhar torneios e inscrições entre navegadores e dispositivos pelo GitHub Pages, sem a necessidade de publicar um servidor Node.js.
- **Acessibilidade:** os botões de favorito informam o estado pela propriedade `aria-pressed` e têm rótulos claros para leitores de tela.
- **Segurança e LGPD:** a aplicação não envia senha, documento, telefone, endereço ou outro dado sensível. No Firestore, o projeto deve usar regras que permitam apenas as operações necessárias e solicitar consentimento caso sejam adicionados dados pessoais.
- **Na UC8:** em um banco de verdade, seriam criadas autenticação, regras de autorização, coleções relacionais, validação no servidor e critérios de privacidade, além de restrições para impedir que usuários alterem inscrições ou torneios de outras pessoas.
