"use client"

import { useCallback, useEffect, useState } from 'react'
import { OTA_BASE_URL } from '@/lib/github-release'

const WECHAT_QR_FETCH_TIMEOUT_MS = 8000

export type WeChatGroupQrPayload = {
  configured?: boolean
  imageUrl?: string
  imagePath?: string
  contentType?: string
  size?: number
  sha256?: string
  note?: string
  uploadedAt?: string
  expiresAt?: string
  expired?: boolean
  remainingSeconds?: number
}

export type WeChatGroupQrState =
  | { status: 'loading' }
  | {
      status: 'ready'
      imageUrl: string
      note: string
      expiresAt: string
    }
  | { status: 'expired'; expiresAt: string }
  | { status: 'unconfigured' }
  | { status: 'error' }

export function buildWeChatGroupQrMetaUrl(): string {
  return `${OTA_BASE_URL}/api/public/community/wechat-group`
}

export function resolveWeChatGroupQrImageUrl(payload: WeChatGroupQrPayload): string {
  const imagePath = payload.imagePath?.trim()
  if (imagePath && imagePath.startsWith('/')) {
    return `${OTA_BASE_URL}${imagePath}`
  }
  return payload.imageUrl?.trim() || ''
}

export function formatWeChatGroupExpiryDate(iso?: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

async function fetchWeChatGroupQr(signal?: AbortSignal): Promise<WeChatGroupQrState> {
  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }
  const timer = setTimeout(() => controller.abort(), WECHAT_QR_FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(buildWeChatGroupQrMetaUrl(), {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!res.ok) {
      return { status: 'error' }
    }
    const data = (await res.json()) as WeChatGroupQrPayload
    if (!data?.configured) {
      return { status: 'unconfigured' }
    }

    const expiresAt = data.expiresAt?.trim() || ''
    const parsedExpiry = expiresAt ? Date.parse(expiresAt) : Number.NaN
    const isExpired =
      Boolean(data.expired) ||
      (Number.isFinite(parsedExpiry) && Date.now() >= parsedExpiry)
    if (isExpired) {
      return { status: 'expired', expiresAt }
    }

    const imageUrl = resolveWeChatGroupQrImageUrl(data)
    if (!imageUrl) {
      return { status: 'unconfigured' }
    }

    return {
      status: 'ready',
      imageUrl,
      note: data.note?.trim() || '',
      expiresAt,
    }
  } catch {
    return { status: 'error' }
  } finally {
    clearTimeout(timer)
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort)
    }
  }
}

export function useWeChatGroupQr(enabled = true): {
  qr: WeChatGroupQrState
  reload: () => void
  markImageError: () => void
} {
  const [qr, setQr] = useState<WeChatGroupQrState>({ status: 'loading' })
  const [reloadNonce, setReloadNonce] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    setQr({ status: 'loading' })

    void fetchWeChatGroupQr(controller.signal).then((next) => {
      if (!controller.signal.aborted) {
        setQr(next)
      }
    })

    return () => {
      controller.abort()
    }
  }, [enabled, reloadNonce])

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1)
  }, [])

  const markImageError = useCallback(() => {
    setQr({ status: 'error' })
  }, [])

  return { qr, reload, markImageError }
}
