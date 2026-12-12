'use client'

import { useEffect, useState } from 'react'
import { Coffee, X } from 'lucide-react'
import { trackWidgetKraftEvent } from '@/lib/widgetkraft-analytics'

export const BUY_ME_COFFEE_URL = 'https://buymeacoffee.com/darshcodez'

const BMC_PLACEMENT: Record<'default' | 'footer' | 'banner', string> = {
  default: 'hero',
  footer: 'footer',
  banner: 'floating-banner',
}

const BANNER_STORAGE_KEY = 'localbridge-bmc-banner-dismissed'
const BANNER_DELAY_MS = 30_000

function CoffeeMark({ className }: { className?: string }) {
  return <Coffee className={className} aria-hidden strokeWidth={2} />
}

export function BuyMeCoffeeButton({
  className = '',
  variant = 'default',
}: {
  className?: string
  variant?: 'default' | 'footer' | 'banner'
}) {
  const classes = [
    variant === 'footer' ? 'footer-bmc-button' : '',
    variant === 'banner' ? 'bmc-banner-cta' : '',
    variant === 'default' ? 'button button-bmc' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const placement = BMC_PLACEMENT[variant]

  return (
    <a
      href={BUY_ME_COFFEE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
      data-wk-bmc="link"
      aria-label="Support LocalBridge on Buy Me a Coffee"
      onClick={() => {
        trackWidgetKraftEvent('click', 'Buy Me a Coffee Click', {
          placement,
          section: placement === 'floating-banner' ? 'floating-banner' : placement === 'footer' ? 'footer' : 'hero',
          href: BUY_ME_COFFEE_URL,
          target: '_blank',
        })
      }}
    >
      <CoffeeMark className="bmc-button-icon" />
      <span>Buy me a coffee</span>
    </a>
  )
}

export function BuyMeCoffeeTimedBanner() {
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  const dismiss = (reason: 'close' | 'maybe-later') => {
    trackWidgetKraftEvent('custom', 'Buy Me a Coffee Banner Dismissed', {
      section: 'floating-banner',
      dismissMethod: reason,
    })
    try {
      sessionStorage.setItem(BANNER_STORAGE_KEY, '1')
    } catch {
      /* ignore */
    }
    setVisible(false)
  }

  useEffect(() => {
    setMounted(true)
    let dismissed = false
    try {
      dismissed = sessionStorage.getItem(BANNER_STORAGE_KEY) === '1'
    } catch {
      dismissed = false
    }
    if (dismissed) return

    const timer = window.setTimeout(() => setVisible(true), BANNER_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!visible) return
    trackWidgetKraftEvent('custom', 'Buy Me a Coffee Banner Shown', {
      section: 'floating-banner',
      delayMs: BANNER_DELAY_MS,
    })
  }, [visible])

  if (!mounted || !visible) return null

  return (
    <aside
      className="bmc-floating-banner"
      data-wk-bmc="banner"
      role="dialog"
      aria-labelledby="bmc-banner-title"
      aria-describedby="bmc-banner-desc"
    >
      <button
        type="button"
        className="bmc-banner-close"
        onClick={() => dismiss('close')}
        aria-label="Close support banner"
      >
        <X aria-hidden />
      </button>
      <div className="bmc-banner-head">
        <span className="bmc-banner-icon-wrap" aria-hidden>
          <CoffeeMark className="bmc-banner-icon" />
        </span>
        <h2 id="bmc-banner-title" className="bmc-banner-title">
          Love LocalBridge?
        </h2>
      </div>
      <p id="bmc-banner-desc" className="bmc-banner-copy">
        Support me on Buy Me a Coffee so I can keep LocalBridge free forever. No sign-up.
      </p>
      <div className="bmc-banner-actions">
        <BuyMeCoffeeButton variant="banner" />
        <button type="button" className="bmc-banner-later" onClick={() => dismiss('maybe-later')}>
          Maybe later
        </button>
      </div>
    </aside>
  )
}