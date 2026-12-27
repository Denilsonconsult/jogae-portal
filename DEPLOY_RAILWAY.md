# Jogaê 4.0 no Railway

O site, a API e o WebSocket usam um único serviço Node.js 24. O SQLite guarda os dados do Jogaê. As mesas abertas ficam na memória do processo.

## Instalação

1. Se for atualizar uma instalação, termine as partidas em andamento e faça uma cópia de segurança do banco antes da troca. Preserve o volume do serviço anterior.
2. Descompacte o ZIP. No repositório privado usado pelo Railway, deixe `Dockerfile`, `railway.json`, `server.mjs` e `package.json` na raiz do serviço. Não inclua bancos, arquivos de ambiente ou chaves. No Railway, conecte esse repositório ao serviço.
3. Em **Volumes**, anexe ao serviço um volume persistente dedicado, montado em **`/data`**. Use **uma réplica**. O diretório existente na imagem é temporário até que um volume seja conectado.
4. Mantenha o construtor Dockerfile e os comandos definidos na imagem. Um comando de início personalizado pode ignorar a preparação do volume e a redução de privilégios. O Railway fornece `PORT`. O servidor escuta em todas as interfaces nessa porta.
5. Confira as variáveis abaixo. Gere um domínio HTTPS no Railway, configure `PUBLIC_ORIGIN` e implante as alterações. O caminho de verificação de saúde é `/health`.
6. Aguarde a resposta HTTP 200 com `{"status":"ok"}`. Abra o site, altere o apelido de um perfil de teste e faça uma nova implantação controlada. Confirme que o apelido persiste. Valide a aprovação de entrada usando duas sessões independentes no mesmo domínio.

## Variáveis do serviço

| Variável | Configuração |
| --- | --- |
| `NODE_ENV` | A imagem já define `production`. |
| `DB_PATH` | A imagem usa `/data/jogae.sqlite`. Aponte para o arquivo existente se houver uma instalação anterior. Garanta acesso ao usuário 1000 se personalizar o caminho. |
| `STORE_MODE` | A imagem define `demo` para simular fichas. Use `off` para bloquear a loja e novas operações de crédito. |
| `PUBLIC_ORIGIN` | Origem HTTPS exata, sem caminho nem barra final. Exemplo `https://jogos.example`. |
| `ADMIN_PIN` | Opcional. Sem um segredo de pelo menos 16 caracteres, o painel de ofertas fica desativado. Para usar `/#ofertas-admin`, configure um segredo aleatório exclusivo no Railway. Nunca o salve no repositório ou no frontend. |
| `PG_MIRROR`, `DATABASE_URL` | Opcionais. Somente com `PG_MIRROR=1` e a URL o processo copia alguns dados para relatórios no PostgreSQL. Esse espelho é parcial e não serve para restaurar o site. |
| `REDIS_URL` | Opcional para notificações de atualização das salas. Os jogos, as sessões e o controle de acesso continuam dependendo da instância principal. |

O serviço funciona sem PostgreSQL, Redis ou conta de vendedor. Deixe as variáveis opcionais em branco até validar cada integração separadamente. A versão entregue usa pagamentos simulados, sem chaves bancárias. O endereço de webhook Asaas está inativo.

## Cópia e restauração

Execute no serviço com o usuário do aplicativo e o mesmo `DB_PATH` do servidor.

```sh
node scripts/backup.mjs
```

A ferramenta usa a API de backup online do SQLite, cria um arquivo com nome único na pasta `backups` ao lado do banco e confere a integridade da cópia. É possível indicar outra pasta de destino como argumento. Mantenha uma cópia protegida fora do volume, com acesso restrito e retenção definida. O arquivo contém dados de conta e sessões.

Para restaurar, pare o serviço e preserve o conjunto atual do banco, incluindo os arquivos auxiliares `-wal` e `-shm`. Instale a cópia verificada no caminho configurado sem misturar os arquivos auxiliares antigos. Confirme as permissões e reinicie com uma réplica. Revise a saúde, as contas, os saldos de teste e o histórico. A restauração recupera o estado salvo no momento da cópia.

## Verificação local com Docker

```sh
docker build -t jogae:4 .
docker run --rm -p 127.0.0.1:3000:3000 --mount type=volume,src=jogae-teste,dst=/data jogae:4
```

Abra [o portal](http://localhost:3000/) e [a verificação de saúde](http://localhost:3000/health). A parada do contêiner encerra as mesas. O volume nomeado preserva os dados. Em redes com uma autoridade certificadora privada, o build aceita o segredo opcional `--secret id=npm_ca,src=/caminho/do/certificado-publico.pem`. A validação TLS continua ativa.

## Antes de convidar o público

Valide o domínio, as políticas de privacidade, a disponibilidade dos backups, a recuperação de conta, a moderação e os limites de uso na borda. Restrinja o acesso administrativo. Teste carga e abuso em ambiente autorizado. O modo de teste não deve receber dados de pagamento reais.
