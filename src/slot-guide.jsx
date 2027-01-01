import { SymbolArt } from './slot-stage'

export default function MachineGuide({ machine }) {
  const { columns, lines, special, specialName, jackpot, sectors, payouts, symbols } = machine
  if (sectors)
    return (
      <section className="vs-guide">
        <strong>Prêmios dos {sectors.length} setores</strong>
        <p>
          O ponteiro no topo indica o resultado. Multiplique o valor do giro pelo número do setor. O zero não
          paga prêmio.
        </p>
        <ol>
          {sectors.map((m, i) => (
            <li key={i} className={m === jackpot ? 'vs-max-sector' : ''}>
              {m}×
            </li>
          ))}
        </ol>
      </section>
    )
  return (
    <section className="vs-guide">
      <strong>{lines.length === 1 ? 'Linha central' : lines.length + ' linhas de prêmio'}</strong>
      <p>
        Combine símbolos iguais a partir do rolo da esquerda. Só vale o maior prêmio do giro.{' '}
        {symbols.includes(8) && 'O WILD substitui qualquer símbolo nas combinações comuns.'}
      </p>
      <div>
        {lines.map((line, i) => (
          <svg viewBox={'0 0 ' + columns * 10 + ' 30'} key={i} role="img" aria-label={'Linha ' + (i + 1)}>
            {Array.from({ length: columns * 3 }, (_, n) => (
              <circle
                key={n}
                cx={5 + (n % columns) * 10}
                cy={5 + Math.floor(n / columns) * 10}
                r="1.9"
                fill="#827bb0"
              />
            ))}
            <polyline
              points={line.map((n, j) => 5 + j * 10 + ',' + (5 + Math.floor(n / columns) * 10)).join(' ')}
              fill="none"
              stroke="#ffdf59"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3.5"
            />
          </svg>
        ))}
      </div>
      <p>
        {Object.entries(payouts)
          .map(([n, factor]) => n + ' iguais pagam ' + factor + '×')
          .join(' · ')}
      </p>
      {special !== null && (
        <aside>
          <SymbolArt icon={special} />
          <span>
            <strong>Jackpot de {jackpot}×</strong>
            <br />
            Três símbolos de {specialName} nos três primeiros rolos de uma linha, sem curinga.
          </span>
        </aside>
      )}
    </section>
  )
}
