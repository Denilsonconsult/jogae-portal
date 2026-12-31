import { useState } from 'react'
import { DoorOpen, Maximize2, Minimize2 } from 'lucide-react'
import { byId } from './data.mjs'
import { HallSidebar, HallChat, useHall } from './hall-sidebar'
import { TableEmojiChat } from './club-suite'

export function CardMatchSidebar({ match, quickTable, ctx, fullscreen, toggleFullscreen, onReturn }) {
  const [sideTab, setSideTab] = useState('sala')
  const hall = quickTable?.hall || ctx.lobbyHall
  const { data, problem, updateMessages } = useHall(hall, match.game, ctx.user.id, match.invite)
  const game = byId[match.game]
  const hallName = data.halls.find((h) => h.id === hall)?.name || quickTable?.name
  // Uma partida por convite usa exclusivamente a lista e as mensagens da própria mesa.
  const players = match.invite
    ? match.players.filter(Boolean).map((p) => ({
        ...p,
        me: p.id === ctx.user.id,
        tableNo: match.tableNo,
      }))
    : data.playersList.map((p) => (p.me && quickTable?.number ? { ...p, tableNo: quickTable.number } : p))
  return (
    <HallSidebar
      players={players}
      sideTab={sideTab}
      setSideTab={setSideTab}
      individual={!game.room}
      settings={
        <div className="ludi-ajustes-box">
          <h4>Ajustes da partida</h4>
          <button type="button" className="ludi-salas-btn full" onClick={toggleFullscreen}>
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
          <button type="button" className="ludi-salas-btn full" onClick={onReturn}>
            <DoorOpen size={16} /> Voltar ao salão
          </button>
        </div>
      }
    >
      {match.invite ? (
        <TableEmojiChat matchId={match.id} ctx={ctx} embedded />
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
    </HallSidebar>
  )
}
