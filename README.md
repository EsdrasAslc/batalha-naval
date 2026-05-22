# 🚢 Batalha Naval Online

Um jogo clássico de Batalha Naval multiplayer online, moderno e dinâmico, construído com as mais recentes tecnologias web. Jogue contra seus amigos em tempo real, sem necessidade de cadastro!

> **Propósito do Projeto:** Este jogo foi desenvolvido com o intuito de criar uma experiência de Batalha Naval que fosse simples de iniciar, totalmente gratuita e intuitiva, com foco especial em ser acessível e divertido para alunos do **Ensino Fundamental II**.

## ✨ Funcionalidades

- **Multijogador em Tempo Real**: Crie uma sala e compartilhe o link/código com um amigo para jogar.
- **Sem Complicações**: Não é necessário criar conta ou fazer login (jogabilidade anônima).
- **Posicionamento de Navios**: Sistema intuitivo de posicionamento de frota com validação.
- **Jogabilidade Dinâmica**:
  - Sistema de turnos em tempo real.
  - Turno bônus ao acertar um navio inimigo!
  - Animações visuais e efeitos sonoros imersivos ao atingir e destruir navios.
- **🏆 Modo Torneio Competitivo**:
  - Temporizador de 5 minutos com derrota automática por tempo esgotado.
  - Sistema de pontuação e desempate baseado na eficiência de tempo.
  - Sistema de cores dinâmicas no tabuleiro (amarelo para acertos, vermelho para navios afundados).
  - Painel de referência de navios restantes.
  - Opção de alternar a visibilidade do tabuleiro pelo jogador.

## 🛠️ Tecnologias Utilizadas

- **[Next.js 16](https://nextjs.org/)** (App Router) - Framework React
- **[React 19](https://react.dev/)** - Biblioteca de UI
- **[Tailwind CSS v4](https://tailwindcss.com/)** - Estilização e design responsivo
- **TypeScript** - Segurança e tipagem estática
- **Gerenciamento de Estado em Memória** para processamento rápido das partidas

## 🚀 Como Executar o Projeto Localmente

1. **Clone o repositório**
   ```bash
   git clone https://github.com/seu-usuario/batalha-naval.git
   cd batalha-naval
   ```

2. **Instale as dependências**
   ```bash
   npm install
   # ou
   yarn install
   # ou
   pnpm install
   ```

3. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   # ou
   yarn dev
   # ou
   pnpm dev
   ```

4. **Acesse o jogo**
   Abra o seu navegador e acesse [http://localhost:3000](http://localhost:3000) para ver o jogo em ação.

## 📂 Estrutura Principal

- `/app`: Rotas e páginas da aplicação (Next.js App Router).
  - `/app/api`: Endpoints da API para gerenciar o estado global das salas e torneios.
  - `/app/tournament`: Páginas dedicadas ao modo torneio.
- `/components`: Componentes reutilizáveis da interface (tabuleiros, peças, modais).
- `/lib`: Funções utilitárias, lógica principal do jogo e estado.

## 🤝 Como Contribuir

Contribuições são super bem-vindas! Se você encontrou um bug ou tem uma ideia para uma nova funcionalidade, sinta-se à vontade para abrir uma _issue_ ou enviar um _pull request_.

1. Faça um Fork do projeto
2. Crie uma branch para sua modificação (`git checkout -b feature/MinhaNovaFuncionalidade`)
3. Faça o commit das suas alterações (`git commit -m 'Feat: adiciona nova funcionalidade incrível'`)
4. Faça o push para a branch (`git push origin feature/MinhaNovaFuncionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se livre para utilizá-lo, estudá-lo e modificá-lo.
