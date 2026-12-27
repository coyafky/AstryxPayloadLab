'use client'

import { Button } from '@astryxdesign/core/Button'
import React, { useState } from 'react'

export const AstryxLabActions: React.FC = () => {
  const [clicks, setClicks] = useState(0)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        label={
          clicks === 0 ? 'Test interaction' : `Clicked ${clicks} time${clicks === 1 ? '' : 's'}`
        }
        onClick={() => setClicks((count) => count + 1)}
        variant="primary"
      />
      {clicks > 0 ? (
        <Button label="Reset" onClick={() => setClicks(0)} size="sm" variant="ghost" />
      ) : null}
    </div>
  )
}
