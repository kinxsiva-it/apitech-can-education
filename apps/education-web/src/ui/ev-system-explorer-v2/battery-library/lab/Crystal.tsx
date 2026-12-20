import { useState } from 'react'
import { ocv } from '../../../../simulator/battery/balancing'
import { CELL_PRESETS } from '../../../../simulator/battery/packCalculator'

export function Crystal({ kind }: { kind: 'lfp' | 'nmc' | 'graphite' }) {
  const lfp = kind === 'lfp',
    graphite = kind === 'graphite'
  return (
    <figure>
      <svg
        role="img"
        aria-label={lfp ? 'โอลิวีน' : 'โครงสร้างชั้น'}
        viewBox="0 0 228 88"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <g key={i} transform={'translate(15 ' + (15 + i * 28) + ')'}>
            {Array.from({ length: 8 }, (_, n) => (
              <g key={n} transform={'translate(' + n * 26 + ' 0)'}>
                {lfp ? (
                  <path
                    d={
                      n % 2
                        ? 'M-10 -7L10 -7L0 10Z'
                        : 'M-10 0L-6 -10H6L10 0L6 10H-6Z'
                    }
                    fill={n % 2 ? '#bf7647' : '#328874'}
                    stroke="#96c9b8"
                  />
                ) : (
                  <path
                    d="M-13 0L-6 -8H6L13 0L6 8H-6Z"
                    fill={graphite ? '#415362' : '#416d8b'}
                    stroke="#b2d3dd"
                  />
                )}
                {i < 2 && (
                  <circle
                    cx={lfp ? 12 : 4}
                    cy={lfp ? 8 : 14}
                    r="3.5"
                    fill="#72ffd4"
                  />
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <figcaption>
        {lfp ? (
          'LiFePO₄ · โอลิวีน'
        ) : graphite ? (
          'กราไฟต์ · ชั้นคาร์บอน'
        ) : (
          <>
            LiNi<sub>x</sub>Mn<sub>y</sub>Co<sub>z</sub>O₂ · ออกไซด์แบบชั้น
          </>
        )}
      </figcaption>
    </figure>
  )
}
export function CompareCurves({ ah }: { ah: number }) {
  const [equal, setEqual] = useState(false)
  const [target, change] = useState(2560)
  return (
    <div className="bl">
      <div className="bl-row">
        <button aria-pressed={!equal} onClick={() => setEqual(false)}>
          จำนวนเซลล์เท่ากัน
        </button>
        <button aria-pressed={equal} onClick={() => setEqual(true)}>
          เป้าหมาย Wh เท่ากัน
        </button>
      </div>
      {equal && (
        <label>
          พลังงานเป้าหมาย (Wh)
          <input
            type="number"
            value={target}
            min="1"
            max="1000000"
            onChange={(e) => {
              if (e.target.validity.valid && +e.target.value > 0)
                change(+e.target.value)
            }}
          />
        </label>
      )}
      <div className="bl-crystal">
        {(['nmc', 'lfp'] as const).map((kind) => {
          const u = ah * CELL_PRESETS[kind].nominalV,
            count = equal ? Math.ceil(target / u) : 16
          return (
            <div key={kind}>
              <Crystal kind={kind} />
              <b>
                {count} เซลล์ ≈ {(u * count).toFixed(2)} Wh
              </b>
            </div>
          )
        })}
      </div>
      <small>
        x + y + z = 1 · โครงผลึกเชิงแนวคิด จุดเขียวแทน Li
        ไม่ระบุตำแหน่งอะตอมจริง จำนวนปัดขึ้นเพื่อให้ถึงเป้าหมาย
      </small>
      <svg
        viewBox="0 0 480 170"
        role="img"
        aria-label="กราฟสาธิตแรงดันวงจรเปิดกับ SOC"
      >
        {[3, 3.5, 4].map((v) => (
          <g key={v} transform={'translate(0 ' + (142 - (v - 2.8) * 86) + ')'}>
            <text fill="#91b3c2" x="3" fontSize="11">
              {v} V
            </text>
            <path d="M40 0H442" stroke="#28434b" />
          </g>
        ))}
        {(['lfp', 'nmc'] as const).map((id) => (
          <g key={id}>
            <polyline
              points={Array.from(
                { length: 101 },
                (_, i) =>
                  40 + 4 * i + ',' + (142 - (ocv(id, i / 100) - 2.8) * 86),
              ).join(' ')}
              fill="none"
              strokeWidth="2.5"
              stroke={CELL_PRESETS[id].color}
            />
            <text
              x="445"
              y={148 - (ocv(id, 1) - 2.8) * 86}
              fontSize="12"
              fill={CELL_PRESETS[id].color}
            >
              {id.toUpperCase()}
            </text>
          </g>
        ))}
        <text fill="#acd0de" x="40" y="160" fontSize="12">
          0%
        </text>
        <text fill="#acd0de" x="218" y="160" fontSize="12">
          SOC
        </text>
        <text fill="#acd0de" x="400" y="160" fontSize="12">
          100%
        </text>
      </svg>
      <small>
        กราฟ OCV–SOC สาธิตจากจุดสมมติใน balancing.ts ช่วงกลางของ LFP
        แรงดันใกล้กันมากแม้ SOC ต่างกัน จึงใช้แรงดันอย่างเดียวแยกสถานะได้ยาก
      </small>
    </div>
  )
}
