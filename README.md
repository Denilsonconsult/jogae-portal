# Jogaê 4.0

Portal em português com 23 jogos, 13 modalidades com salas privadas, 7 com duplas, lista de jogadores online, ranking, torneios semanais e uma loja de fichas de teste. O projeto tem marca, código, ilustrações e banco de dados próprios. Os perfis são exclusivos do Jogaê.

Veja as [mudanças desta versão](ANALISE.md) e as [instruções do Railway](DEPLOY_RAILWAY.md).

## Executar

Use Node.js 24 LTS com npm. Descompacte o projeto e execute os comandos na pasta que contém `package.json`.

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
| `STORE_MODE` | `demo` em desenvolvimento, desabilitado com `NODE_ENV=production` se omitido. O Docker define `demo` explicitamente | `demo` ativa a simulação. `off` desativa a loja, os créditos e as molduras de teste |
| `PUBLIC_ORIGIN` | Não configurado | Origem externa exata, por exemplo `https://jogos.example`, quando um proxy altera o cabeçalho Host |

## Quem está online

Toque no contador verde no topo ou escolha **Jogadores online** no menu do avatar. Busque por apelido, número de perfil ou jogo. Cada perfil conta uma vez, inclusive o seu. O número de pessoas em cada jogo também aparece na capa quando há jogadores online. O site retira robôs e perfis bloqueados da lista. A presença expira até 45 segundos após a última atualização. O código de uma sala não aparece na lista pública.

## Salas, duplas e privacidade

1. Abra **Salas** no menu ou na capa de um jogo. Escolha a sala e uma mesa livre. Para convidar pelo número do perfil, use **Criar sala privada**.
2. Selecione a modalidade. Em Tranca, Buraco, Rummy, Truco Paulista, Dominó, Ludo e Parcheesi, escolha **Individual** (1 × 1) ou **Duplas** (2 × 2). Para restringir a entrada, indique o número que aparece em **Meu perfil** de cada convidado. Em duplas, informe até três números separados por vírgula.
3. Use **Convidar** para chamar um perfil online. O convite aparece no Jogaê e a pessoa toca em **Pedir entrada**. Você também pode compartilhar o código de seis caracteres. O convidado abre o mesmo site em outra sessão e escolhe **Entrar com código**. Para testar sozinho, use navegadores ou perfis independentes.
4. Confira o apelido e o número do perfil. Convites e pedidos expiram em três minutos. Só o anfitrião escolhe quem entra e em qual dupla. Ao preencher o último lugar, a partida começa. Para começar com menos de quatro pessoas, toque em **Completar com robôs**. Se preferir jogar direto com robôs, escolha **Duplas** antes do primeiro lance no jogo aberto pelo catálogo.
5. **Recusar** impede a entrada nessa sala. **Trancar** cancela pedidos e convites e impede novas solicitações até a sala ser destrancada. **Bloquear** impede partidas entre os dois perfis em todas as salas, inclusive se mudarem o apelido. Bloquear durante uma partida encerra a mesa sem pontuar. Para gerenciar a lista ou bloquear pelo número, abra o menu do avatar e escolha **Jogadores bloqueados**.

O bloqueio identifica o perfil. Uma nova conta ou um navegador sem o cookie anterior pode criar um perfil diferente. Para impedir a entrada de desconhecidos mesmo se o código circular, use a restrição por número e confira a solicitação antes de aceitar.

### VideoSlots

Abra **Jogos → Cassino → VideoSlots**. A galeria reúne 38 máquinas de rolos e duas rodas de prêmios. Use as setas, a barra inferior ou arraste as capas. Com o teclado, use as setas para navegar, Home e End para ir às extremidades e Enter para abrir um jogo.

A capa escolhida define o jogo principal. A seta rosa recolhe ou mostra as duas máquinas auxiliares. Toque na casinha para voltar à galeria durante a rodada. Cada jogo conserva sua aposta e seu último resultado ao trocar de capa.

As máquinas têm três, quatro ou cinco rolos. Combine símbolos iguais a partir da esquerda em uma das linhas indicadas no botão de informações. O WILD substitui símbolos comuns. Para ganhar o jackpot, os três primeiros símbolos de uma linha devem ser os do prêmio especial, sem curinga. O Pomar Tropical só tem prêmios comuns. Na Roda de Fogo e na Roda Neon, o setor sob a seta multiplica o valor do giro. O zero não paga prêmio.

Cada rodada começa com 200.000 créditos de demonstração e até seis giros compartilhados. Os botões **+** e **−** ajustam a aposta de cada máquina. **Max Bet** seleciona o valor máximo. Para girar, toque em **Spin**. Para repetir, segure **Spin** na principal ou toque em **Auto** nas laterais. Use **Parar** para interromper. O servidor encerra a rodada no primeiro prêmio ou após o sexto giro. Os créditos da rodada não afetam as fichas da conta.

Use **Jogar novamente** para reiniciar no mesmo jogo ou **Escolher outro jogo** para começar na galeria. A engrenagem permite ativar o giro rápido. A partida continua valendo pontos e experiência. Ao subir de nível, o perfil recebe o bônus de fichas habitual do portal. Para validar o catálogo, execute `npm test`. Com o Chromium instalado, execute `npm run build` e `npm run test:ui -- slots` para testar a interface.

### Mesas no salão

Ao clicar em **Jogar** em Truco Paulista, Poker Texas, Tranca, Buraco, Rummy, Paciência, Joker Poker ou Blackjack, você entra no salão do jogo. **Jogar agora** inicia uma partida rápida. **Abrir** e **Criar mesa** permitem configurar uma mesa com outras pessoas nos jogos multijogador. Em Paciência, Joker Poker e Blackjack, esses botões iniciam uma partida individual. Use **Salas** para voltar ao salão durante uma partida.

Há 50 salas em quatro faixas de fichas, com a opção de jogar grátis. Acesse [Tranca em Aracaju](http://localhost:3000/#salas/tranca/aracaju) no servidor local. Abra uma mesa, escolha o formato e defina de 15 a 60 segundos por turno. O servidor acompanha o prazo e, na próxima atualização após o vencimento, executa uma ação automática. Em Tranca e Buraco, desative o modo expresso para disputar várias rodadas com meta de pontos.

Uma mesa pública aparece no salão. A entrada ainda depende de aprovação. Tranca, Buraco e Rummy permitem habilitar espectadores em mesas públicas. Eles veem o jogo na mesa e o tamanho das mãos. O chat da mesa é exclusivo dos participantes. O chat do salão é compartilhado entre visitantes da mesma sala. Os dois chats ficam em memória.

## Tranca, Buraco e Rummy

- Na **Tranca**, o 3 preto bloqueia o lixo. Nos demais casos, você precisa conseguir baixar o topo imediatamente. Toque no lixo para ver uma sugestão, ajuste as cartas selecionadas e toque no destino destacado. A carta de cima entra no jogo e as outras vão para a mão. Toque no lixo novamente para cancelar a prévia.
- No **Buraco**, escolha a modalidade antes da primeira jogada ou ao criar a sala. **Aberto** usa sequências e permite levar o lixo sem baixar. **Fechado** admite sequências e trincas. **Fechado STBL** admite apenas sequências. As duas mesas fechadas incluem jokers e exigem o uso imediato do topo como na Tranca. Só o topo e o total de cartas do lixo fechado são enviados aos jogadores.
- Na Tranca e no Buraco, uma estrela dourada marca a canastra limpa necessária para bater. A cinza marca uma canastra suja. Se o monte acabar, um morto disponível vira o novo monte.
- No **Rummy**, a compra do lixo dá apenas a carta de cima. É possível completar jogos dos adversários. A mão inicial tem 10 cartas no individual e 7 por pessoa em duplas. O ás pode vir antes do 2 ou depois do rei.
- Selecione as cartas da mão. Toque na área destacada da sua mesa para baixar um jogo novo ou sobre uma combinação destacada para completá-la. Em duplas, os parceiros compartilham as combinações, a pontuação e, quando houver, o morto. Cada mão permanece privada durante a partida.
- Quando houver uma sugestão disponível, **Sugerir jogo** marca cartas. Confira e toque no destino para jogar. Para mudar a seleção, toque em uma carta marcada ou em **Limpar**.
- Para descartar, dê dois toques rápidos na mesma carta ou toque na carta e no lixo em qualquer ordem. Se tocar primeiro no lixo, toque nele novamente para cancelar a escolha.

## Fichas de teste

No topo, toque no saldo. Escolha um dos seis pacotes e simule Pix, cartão, boleto ou PayPal. Depois de revisar, simule a aprovação, recusa ou cancelamento. O **Extrato** reúne até 30 pedidos e 100 lançamentos e permite retomar um pedido pendente por até 30 minutos. Os preços e as quantidades padrão estão em `src/shop-data.mjs`. O servidor confere cada oferta e impede a duplicação do crédito.

A loja funciona em modo de demonstração. Nenhuma cobrança, transferência ou saque é gerado. O sistema não solicita CPF, cartão ou chave Pix. O Asaas está desconectado. O banco de teste usa tabelas com prefixo `demo_`. Mantenha-o separado de qualquer operação financeira futura.

Tranca, Buraco e Rummy oferecem mesas opcionais com fichas de teste entre pessoas. Cada participante aceita o valor de entrada. A reserva passa a valer quando todos os lugares forem preenchidos. O saldo disponível desconta as reservas antes das compras. Em uma vitória, cada vencedor ganha o valor combinado e cada perdedor perde o mesmo valor. Sair de uma partida em andamento conta como abandono. Empates e cancelamentos por bloqueio liberam as reservas. Uma reinicialização encerra as partidas e libera as reservas temporárias.

## Perfil e clube

O portal abre com um perfil de visitante. No menu do avatar, crie uma conta para recuperar o perfil em outro navegador. Use **Meu perfil** para editar o apelido, consultar o histórico e escolher quem pode ver suas informações ou enviar convites. As preferências do perfil não ocultam o apelido do ranking nem da mesa.

### Loja de avatares

Em **Meu perfil**, escolha o perfil masculino ou feminino e salve. Abra **Loja de avatares** pelo menu do avatar.

- **Especial → Looks** oferece 120 combinações editáveis por perfil. Escolha uma, troque qualquer peça e confira o valor antes de comprar. O preço inclui apenas as peças que ainda faltam no armário. Em **Novidades** há também 12 personagens prontos por perfil, com roupa fixa. Selecionar uma aba de personalização volta ao corpo editável.
- **Rosto** reúne oito tons de pele, corpo, formato, olhos, sobrancelhas e tatuagem facial. Em **Rostos do mundo**, os personagens são fictícios, com oito países de origem por perfil. O tom de pele é independente do personagem. A maquiagem aparece no perfil feminino.
- **Cabelo** permite filtrar por estilo e usar uma paleta de 20 cores. As perucas de torcidas mantêm as cores originais.
- **Camisas → Roupas e calçados** dá acesso a polos, regatas, camisas casuais, calças, bermudas, shorts, saias, vestidos, macacões, tênis, sandálias e sapatos conforme o perfil. Há quatro conjuntos por perfil em cada uma das categorias **Praia**, **Piscina**, **Surfe** e **Íntimas**. Uma peça inteira substitui a parte de cima e a de baixo. Vestir qualquer uma dessas partes remove a peça inteira.
- **Chapéus** troca o modelo na cabeça. Em **Acessórios**, combine óculos, colar, brincos, tatuagem corporal, relógio, pulseira, objeto de mão e asas.

Use **Ordenar** ou deslize a grade para os lados. O menu à direita dos filtros permite pular para uma categoria. Cartões dourados indicam itens disponíveis no armário. Em **Especial → Novos grátis**, há 20 lançamentos gratuitos no total. Cada perfil vê os itens compatíveis e mantém as peças que já possuía. O **X** retira a peça em uso. **Tirar tudo** volta à roupa básica e mantém o tom de pele e os traços já disponíveis no armário. **Desfazer** recupera a combinação anterior.

Em **Meus visuais**, cada perfil tem 16 vagas. A atualização mantém as oito vagas antigas. Salvar uma combinação não altera o avatar em uso. Para vesti-la, escolha o visual e clique em **Usar avatar**. Os 19 retratos antigos ficam em **Armário → Especial → Retratos**, separados por perfil.

Em **Torneios**, a inscrição simulada usa a quantidade de fichas indicada. A lista conta inscrições da semana, de segunda a domingo, pelo horário de Brasília. **Treinar** abre uma partida do jogo. A classificação é a do jogo na semana. Os prêmios são ilustrativos. A versão atual não organiza chaves eliminatórias nem distribui prêmios.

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
npm run test:clube
npm audit --omit=dev
```

Os testes usam servidores e bancos descartáveis. A suíte de interface usa o Chromium em `/usr/bin/chromium`, o caminho indicado em `CHROME` ou o navegador instalado com `npx playwright install chromium`. Para verificar várias larguras com um servidor em execução, use `node test/screens.mjs`. A variável `BASE_URL` define o endereço para as capturas em `tests-output/`.

## Hospedagem

Consulte o [guia do Railway](DEPLOY_RAILWAY.md) para configurar o volume, fazer uma cópia de segurança e verificar a instalação.

Use um serviço com Node.js, HTTPS, um único processo e disco persistente para o banco. Sirva o site e a API na mesma origem. Se houver proxy reverso, configure-o para substituir os cabeçalhos de encaminhamento e aplicar limites por IP na borda. Todos os jogadores precisam acessar a mesma instância. Um código de sala não concede acesso à hospedagem privada.

Antes de uma abertura pública, revise privacidade e retenção de dados, recuperação de conta, backups, monitoramento e proteção contra abuso e sobrecarga. O aplicativo ainda não inclui recuperação de senha nem moderação automatizada de apelidos. Para operar com vários processos será necessário compartilhar o estado das partidas e os limites de requisições. Os testes automatizados não substituem uma auditoria de segurança.
