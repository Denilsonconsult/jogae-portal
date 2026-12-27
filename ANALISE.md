# Análise do Jogaê para Railway

A versão 4.0 foi preparada a partir do arquivo `jogae-railway.zip` enviado. Ela preserva os 23 jogos do projeto, as 50 salas e os 80 avatares. Treze jogos oferecem salas e sete permitem duplas. Os dados pertencem à instalação do Jogaê. Nenhuma credencial de outro portal é necessária.

## O que mudou para quem joga

| Situação encontrada | Como ficou |
| --- | --- |
| A lista de mesas tinha um caminho que permitia entrar sem passar pelo anfitrião. | Os pedidos públicos, por código e por convite usam as mesmas regras de aprovação, bloqueio e privacidade. O anfitrião escolhe o lugar de cada integrante da dupla. |
| A conversa de uma mesa podia ser consultada sem participar. | O servidor confere a participação na leitura e no envio. Espectadores só veem a mesa permitida e as quantidades de cartas. A lista de presença omite os códigos privados. |
| O chat encobria cartas e controles no celular. | O chat fica abaixo da mesa e sai da frente dos diálogos de confirmação. Em Tranca, Buraco e Rummy, a mesa destaca onde comprar, baixar, completar ou descartar. |
| O relógio dependia do navegador. | O servidor mantém o prazo do turno. Recarregar a página conserva o prazo. Cancelar um pedido que acaba de ser aprovado exige uma nova confirmação antes de abandonar a partida. |
| O jogador podia ficar em dúvida sobre quanto tinha para gastar. | A loja separa saldo disponível e reserva de mesa. O extrato registra pedidos e movimentações. As compras de avatares confirmam o preço no servidor. |
| A quantidade de inscritos incluía valores fixos de demonstração. | A contagem usa inscrições da semana e respeita a capacidade. A interface explica o que é treino e quais prêmios são ilustrativos. |
| As opções de conta estavam dispersas. | Perfil, amigos, convites, preferências de privacidade, histórico e troca de senha ficaram acessíveis pelo avatar. Mudar a senha encerra as outras sessões. |

## Operação e segurança

- Removi a senha administrativa padrão. O painel de ofertas fica desativado até o responsável configurar um segredo próprio.
- A conexão de atualização em tempo real exige sessão e origem válidas. O aviso informa qual sala mudou. Os dados são consultados pela API com as permissões de cada perfil.
- Ajustei a lista de dependências fixadas para a instalação com `npm ci`. O pacote exclui o histórico Git do arquivo recebido, bancos, sessões, segredos, dependências instaladas e artefatos de teste.
- O servidor do contêiner roda com o usuário 1000 depois de preparar o volume. Um novo comando de backup cria uma cópia SQLite consistente e verifica a integridade antes de informar sucesso.
- O caixa simula Pix, cartão, boleto e PayPal. A integração Asaas do arquivo recebido foi desativada. Não há cobrança, dados bancários, saque ou conversão das fichas em dinheiro.

## Verificações realizadas

| Verificação | Resultado |
| --- | --- |
| Regras e API com `npm test` | 71 testes passaram, incluindo autorização, WebSocket, ofertas, conta, reserva e liquidação de fichas de teste. |
| Navegador com `npm run test:ui` | Os 23 jogos foram abertos e exercitados no Chromium a 390 e 1280 px. Foram verificados também cadastro, loja, moderação e uma partida de xadrez com duas sessões. |
| Duplas com `npm run test:duplas` | Quatro sessões sincronizadas, troca de formato nos sete jogos, três gestos de descarte e uso do lixo. |
| Salas com `npm run test:clube` | Três sessões com anfitrião, participante e espectador, retorno às mesas, loja, perfil, armário e cabeçalho de 320 a 1440 px. |
| Docker | O servidor respondeu em porta configurável. Um perfil criado no volume permaneceu após reiniciar o contêiner. O backup e o banco passaram pela verificação de integridade. |
| Dependências de produção | O `npm audit --omit=dev` informou zero vulnerabilidades conhecidas na consulta. Esse resultado cobre as dependências examinadas. |

## Limites da versão

A validação usou Chromium com diferentes dimensões de tela e o Docker local. Ainda faltam testes em aparelhos físicos, uma implantação no Railway e validação de carga. As integrações opcionais com PostgreSQL e Redis não foram testadas com serviços externos. Para operação pública, planeje recuperação de senha, moderação, privacidade, revisão de segurança e restauração periódica de backups.

O portal precisa de um volume em `/data` e uma réplica. Uma reinicialização encerra as partidas e conversas em memória. O bloqueio vale por perfil. Para uma mesa restrita a conhecidos, combine a lista de números de perfil com aprovação individual. O modo de torneios registra inscrições e oferece treino, sem organização automática de chaves nem distribuição de prêmios.

Consulte [como jogar e operar o site](README.md) e [como configurar o Railway](DEPLOY_RAILWAY.md).
