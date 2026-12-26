# Jogaê 3.1

Portal em português com 23 jogos, 13 modalidades com salas privadas, 7 com duplas, lista de jogadores online, ranking, torneios semanais e uma loja de fichas de teste. O projeto tem marca, código, ilustrações e banco de dados próprios. Os perfis são exclusivos do Jogaê.

## Executar

Use Node.js 24 LTS com npm. Descompacte o projeto e execute os comandos na pasta `jogae`.

```sh
npm ci
npm run build
npm start
```

Abra [o portal local](http://localhost:3000). O mesmo processo serve o site e a API. Para desenvolvimento, use `npm run dev` e recarregue a página após editar os arquivos. O servidor de desenvolvimento só atende no endereço local.

| Configuração | Padrão | Finalidade |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP do processo |
| `DB_PATH` | `data/jogae.sqlite` | Arquivo SQLite. Use `:memory:` em testes descartáveis |
| `STORE_MODE` | `demo` em desenvolvimento, desabilitado com `NODE_ENV=production` | `demo` ativa a simulação. `off` desativa a loja, os créditos e as molduras de teste |
| `PUBLIC_ORIGIN` | Não configurado | Origem externa exata, por exemplo `https://jogos.example`, quando um proxy altera o cabeçalho Host |

## Quem está online

Toque no contador verde no topo ou escolha **Jogadores online** no menu do avatar. Busque por apelido, número de perfil ou jogo. Cada perfil conta uma vez, inclusive o seu. O número de pessoas em cada jogo também aparece na capa quando há jogadores online. O site retira robôs e perfis bloqueados da lista. A presença expira até 45 segundos após a última atualização. O código de uma sala não aparece na lista pública.

## Salas, duplas e privacidade

1. No computador, escolha **Criar sala**. No celular, abra **Salas** na barra inferior.
2. Selecione a modalidade. Em Tranca, Buraco, Rummy, Truco Paulista, Dominó, Ludo e Parcheesi, escolha **Individual** (1 × 1) ou **Duplas** (2 × 2). Para restringir a entrada, indique o número que aparece em **Meu perfil** de cada convidado. Em duplas, informe até três números separados por vírgula.
3. Use **Convidar** para chamar um perfil online. O convite aparece no Jogaê e a pessoa toca em **Pedir entrada**. Você também pode compartilhar o código de seis caracteres. O convidado abre o mesmo site em outra sessão e escolhe **Entrar com código**. Para testar sozinho, use navegadores ou perfis independentes.
4. Confira o apelido e o número do perfil. Convites e pedidos expiram em três minutos. Só o anfitrião escolhe quem entra e em qual dupla. Ao preencher o último lugar, a partida começa. Para começar com menos de quatro pessoas, toque em **Completar com robôs**. Se preferir jogar direto com robôs, escolha **Duplas** antes do primeiro lance no jogo aberto pelo catálogo.
5. **Recusar** impede a entrada nessa sala. **Trancar** cancela pedidos e convites e impede novas solicitações até a sala ser destrancada. **Bloquear** impede partidas entre os dois perfis em todas as salas, inclusive se mudarem o apelido. Bloquear durante uma partida encerra a mesa sem pontuar. Para gerenciar a lista ou bloquear pelo número, abra o menu do avatar e escolha **Jogadores bloqueados**.

O bloqueio identifica o perfil. Uma nova conta ou um navegador sem o cookie anterior pode criar um perfil diferente. Para impedir a entrada de desconhecidos mesmo se o código circular, use a restrição por número e confira a solicitação antes de aceitar.

## Tranca, Buraco e Rummy

- Na **Tranca**, o 3 preto bloqueia o lixo. Nos demais casos, você precisa conseguir baixar o topo imediatamente. Toque no lixo para ver uma sugestão, ajuste as cartas selecionadas e toque no destino destacado. A carta de cima entra no jogo e as outras vão para a mão. Toque no lixo novamente para cancelar a prévia.
- No **Buraco**, escolha a modalidade antes da primeira jogada ou ao criar a sala. **Aberto** usa sequências e permite levar o lixo sem baixar. **Fechado** admite sequências e trincas. **Fechado STBL** admite apenas sequências. As duas mesas fechadas incluem jokers e exigem o uso imediato do topo como na Tranca. Só o topo e o total de cartas do lixo fechado são enviados aos jogadores.
- Na Tranca e no Buraco, uma estrela dourada marca a canastra limpa necessária para bater. A cinza marca uma canastra suja. Se o monte acabar, um morto disponível vira o novo monte.
- No **Rummy**, a compra do lixo dá apenas a carta de cima. É possível completar jogos dos adversários. A mão inicial tem 10 cartas no individual e 7 por pessoa em duplas. O ás pode vir antes do 2 ou depois do rei.
- Selecione as cartas da mão. Toque na área destacada da sua mesa para baixar um jogo novo ou sobre uma combinação destacada para completá-la. Em duplas, os parceiros compartilham as combinações, a pontuação e, quando houver, o morto. Cada mão permanece privada durante a partida.
- Quando houver uma sugestão disponível, **Sugerir jogo** marca cartas. Confira e toque no destino para jogar. Para mudar a seleção, toque em uma carta marcada ou em **Limpar**.
- Para descartar, dê dois toques rápidos na mesma carta ou toque na carta e no lixo em qualquer ordem. Se tocar primeiro no lixo, toque nele novamente para cancelar a escolha.

## Fichas de teste

Abra o saldo no topo da tela e escolha um pacote, depois Pix, cartão ou boleto. Revise o total e o saldo previsto. A próxima etapa permite simular aprovação, recusa ou cancelamento. Um pedido pendente pode ser retomado no **Extrato** por até 30 minutos.

Os pacotes e preços são exemplos configuráveis em `src/shop-data.mjs`. A loja não coleta CPF, cartão ou chave Pix. Nenhuma cobrança, título bancário, transferência ou saque é gerado. O servidor calcula os valores pelo catálogo e aplica o crédito uma única vez por pedido aprovado. As fichas podem ser trocadas por molduras de avatar. As partidas são gratuitas e nunca alteram esse saldo.

A simulação usa tabelas próprias com prefixo `demo_`. O extrato exibe os últimos 30 pedidos e os últimos 50 lançamentos. Não há integração financeira em produção. Para aceitar dinheiro, será preciso selecionar um provedor, cadastrar a conta do vendedor, integrar um checkout seguro, verificar as confirmações no servidor e separar os pedidos reais dos dados simulados.

## Catálogo e regras

| Jogos | Partida direta | Sala |
| --- | --- | --- |
| Tranca, Buraco, Rummy, Parcheesi e Tômbola | Contra o computador | Sim |
| Truco Paulista, Dominó, Poker Texas, Ludo, Xadrez e Damas | Contra o computador | Sim |
| Bingo Tropical e Bingo Clássico | Individual | Sim, com sorteios alternados |
| Joker Poker, Jogo do Bicho, VideoSlots, Video Bingo e Palavras Cruzadas | Individual | Não |
| Blackjack, Memória, Frutas da Sorte, Roleta e Paciência | Individual | Não |

Abra **Como jogar** para conferir as regras de cada mesa. Há adaptações para partidas rápidas. Em Tranca, Buraco e Rummy, a rodada termina em até 80 turnos. Parcheesi usa três peões e uma volta de 32 casas. Tômbola marca as cartelas de ambos os jogadores. O Jogo do Bicho é um desafio de adivinhar animais, sem apostas. Palavras Cruzadas aceita respostas com ou sem acento.

Use o coração para favoritar jogos e a tecla `/` para buscar. O ranking reúne os 50 primeiros e a posição do perfil atual. A semana começa na segunda-feira à meia-noite de Brasília. Os pontos são recreativos e não têm valor financeiro.

## Persistência e segurança

- O site usa React e Vite. As fontes e ilustrações são locais. As licenças das bibliotecas distribuídas estão em `public/licencas`.
- O servidor Express usa SQLite com consultas parametrizadas. Nenhum banco, perfil, sessão ou segredo acompanha o pacote. Um banco vazio é criado na primeira execução. Ao atualizar uma instalação anterior, preserve o arquivo e faça uma cópia de segurança consistente com SQLite antes de iniciar o novo servidor.
- Perfis, contas, favoritos, histórico, pontuação, bloqueios e movimentações de teste persistem no banco. Crie uma conta para recuperar o perfil em outro aparelho. Entrar em uma conta existente substitui a sessão de visitante. Os dois perfis não são mesclados.
- A sessão usa um cookie HttpOnly com SameSite Strict por até 30 dias, Secure em HTTPS, rotação no login e opção de sair de todos os aparelhos. No banco, os tokens ficam em forma de resumo. Senhas usam scrypt e salt individual. Contas antigas são atualizadas após login válido.
- A API restringe origens, tamanho das mensagens e frequência das requisições. O servidor valida as permissões, os lances, a vez e a revisão da partida. As respostas das cruzadas, os montes de cartas e as mãos dos rivais ficam ocultos durante a partida.
- As mesas ativas ficam em memória. É possível retomá-las após recarregar a aba. Reiniciar o processo ou ficar uma hora sem jogar encerra essas mesas.

## Verificação

```sh
npm test
npm run test:ui
npm run test:duplas
npm audit --omit=dev
```

Os testes usam servidores e bancos descartáveis. A suíte de interface usa o Chromium em `/usr/bin/chromium`, o caminho indicado em `CHROME` ou o navegador instalado com `npx playwright install chromium`. Para verificar várias larguras com um servidor em execução, use `node test/screens.mjs`. A variável `BASE_URL` define o endereço para as capturas em `tests-output/`.

## Hospedagem

Use um serviço com Node.js, HTTPS, um único processo e disco persistente para o banco. Sirva o site e a API na mesma origem. Se houver proxy reverso, configure-o para substituir os cabeçalhos de encaminhamento e aplicar limites por IP na borda. Todos os jogadores precisam acessar a mesma instância. Um código de sala não concede acesso à hospedagem privada.

Antes de uma abertura pública, revise privacidade e retenção de dados, recuperação de conta, backups, monitoramento e proteção contra abuso e sobrecarga. O aplicativo ainda não inclui recuperação de senha nem moderação automatizada de apelidos. Para operar com vários processos será necessário compartilhar o estado das partidas e os limites de requisições. Os testes automatizados não substituem uma auditoria de segurança.
