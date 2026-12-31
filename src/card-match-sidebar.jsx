import { useState } from 'react'
import { DoorOpen, Maximize2, Minimize2, Settings, UsersRound, MessageSquare } from 'lucide-react'
import { byId } from './data.mjs'
import { HallChat, useHall } from './hall-sidebar'
import { TableEmojiChat } from './club-suite'
import { CardMiniWidget } from './card-mini-widget'

export function CardMatchSidebar({ match, quickTable, ctx, fullscreen, toggleFullscreen, onReturn }) {
  const [sideTab, setSideTab] = useState(match.invite ? 'mesa' : 'sala')
  const hall = quickTable?.hall || ctx.lobbyHall
  const { data, problem, updateMessages } = useHall(hall, match.game, ctx.user.id, match.invite)
  const game = byId[match.game]
  const hallName = data.halls.find((h) => h.id === hall)?.name || quickTable?.name
  const tablePlayers = (match.players || [])
    .filter(Boolean)
    .map((p) => ({
      ...p,
      me: p.id === ctx.user.id,
      tableNo: match.tableNo || quickTable?.number || '13',
    }))
  const roomPlayers = match.invite
    ? tablePlayers
    : data.playersList.map((p) => (p.me && quickTable?.number ? { ...p, tableNo: quickTable.number } : p))

  const activePlayers = sideTab === 'mesa' ? tablePlayers : roomPlayers
  const meList = activePlayers.filter((p) => p.me)
  const othersList = activePlayers.filter((p) => !p.me)

  return (
    <aside className="ludi-sidebar card-classic-sidebar">
      <CardMiniWidget />

      <div className="ludi-side-tabs card-side-tabs">
        <button
          type="button"
          aria-pressed={sideTab === 'sala'}
          className={sideTab === 'sala' ? 'on' : ''}
          onClick={() => setSideTab('sala')}
        >
          <UsersRound size={13} /> Sala
        </button>
        <button
          type="button"
          aria-pressed={sideTab === 'mesa'}
          className={sideTab === 'mesa' ? 'on' : ''}
          onClick={() => setSideTab('mesa')}
        >
          <MessageSquare size={13} /> Mesa
        </button>
        <button
          type="button"
          aria-pressed={sideTab === 'ajustes'}
          className={sideTab === 'ajustes' ? 'on' : ''}
          onClick={() => setSideTab('ajustes')}
        >
          <Settings size={13} /> Ajustes
        </button>
      </div>

      {sideTab === 'ajustes' ? (
        <div className="ludi-ajustes-box">
          <h4>Ajustes da mesa</h4>
          <button type="button" className="ludi-salas-btn full" onClick={toggleFullscreen}>
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
          <button type="button" className="ludi-salas-btn full" onClick={onReturn}>
            <DoorOpen size={16} /> Voltar ao salão
          </button>
        </div>
      ) : (
        <>
          <div className="ludi-players-box">
            <div className="ludi-players-head">
              <span>Jogadores</span>
              <span>Nv.</span>
              <span>Pontos XP</span>
              <span>Mesa</span>
            </div>
            <div className="ludi-players-scroll">
              <div className="ludi-players-group">
                {sideTab === 'mesa' ? 'Jogadores na mesa' : 'Você e seus amigos'}
              </div>
              {meList.map((p) => (
                <div key={p.id || p.name} className="ludi-player-row me">
                  <span className="ludi-p-name">{p.name}</span>
                  <span className="ludi-lv">{p.level ?? 1}</span>
                  <span>{(p.xp ?? 0).toLocaleString('pt-BR')}</span>
                  <span>{p.tableNo || '--'}</span>
                </div>
              ))}
              {sideTab === 'sala' && (
                <div className="ludi-players-group">Outros jogadores ({othersList.length})</div>
              )}
              {othersList.map((p) => (
                <div key={p.id || p.name} className="ludi-player-row">
                  <span className="ludi-p-name">{p.name}</span>
                  <span className="ludi-lv">{p.level ?? 1}</span>
                  <span>{(p.xp ?? 0).toLocaleString('pt-BR')}</span>
                  <span>{p.tableNo || '--'}</span>
                </div>
              ))}
              {!othersList.length && sideTab === 'sala' && (
                <div className="ludi-player-empty">Convide amigos para jogar nesta sala!</div>
              )}
            </div>
          </div>

          <div className="card-side-chat-wrap">
            {sideTab === 'mesa' ? (
              <div className="card-table-chat">
                <div className="card-match-id-note">
                  O identificador de partida é <b>{String(match.id || '000000').slice(-10)}</b>
                </div>
                <TableEmojiChat matchId={match.id} ctx={ctx} embedded />
              </div>
            ) : problem ? (
              <p role="alert" className="error">
                {problem}
              </p>
            ) : (
              <HallChat
                hall={hall}
                hallName={hallName}
                gameName={game.name}
                chat={data.chat}
                updateMessages={updateMessages}
              />
            )}
          </div>
        </>
      )}
    </aside>
  )
}
