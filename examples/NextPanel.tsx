'use client'

import { useState } from 'react'
import { Theme, Tabs, Switch, TrackCard, LikeButton, CopyButton, Notice } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

export default function NextPanel({ src }: { src?: string }) {
  const [liked, setLiked] = useState(false)
  const [compact, setCompact] = useState(false)
  const [manual, setManual] = useState('')
  return (
    <Theme theme="dark">
      <Tabs
        label="Collection"
        items={[
          {
            id: 'track',
            label: 'Track',
            content: (
              <div className="ens-stack">
                <TrackCard
                  title="North window"
                  artist="Field recordings"
                  src={src}
                  action={<LikeButton pressed={liked} onChange={setLiked} />}
                />
                {!compact && <CopyButton text="North window" label="Copy title" onError={setManual} />}
                {manual && <Notice>Copy this title manually — {manual}</Notice>}
              </div>
            ),
          },
          {
            id: 'settings',
            label: 'Settings',
            content: <Switch label="Compact view" checked={compact} onChange={setCompact} />,
          },
        ]}
      />
    </Theme>
  )
}
