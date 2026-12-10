"use client"

import { useEffect, useState } from 'react'

export const GITHUB_REPO =
  process.env.NEXT_PUBLIC_GITHUB_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'boooomkoko/BoomFlow'

export const GITHUB_MCP_REPO =
  process.env.NEXT_PUBLIC_GITHUB_MCP_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'boooomkoko/boomflow-cadence-mcp'

export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`
export const GITHUB_LATEST_RELEASE_URL = `${GITHUB_REPO_URL}/releases/latest`
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`
export const GITHUB_LICENSE_URL = `${GITHUB_REPO_URL}/blob/main/LICENSE`
export const GITHUB_OTA_DOCS_URL = `${GITHUB_REPO_URL}/blob/main/Frontend/docs/resource-ota.md`

export const GITHUB_MCP_REPO_URL = `https://github.com/${GITHUB_MCP_REPO}`
export const GITHUB_MCP_RELEASES_URL = `${GITHUB_MCP_REPO_URL}/releases`
export const GITHUB_MCP_LATEST_RELEASE_URL = `${GITHUB_MCP_REPO_URL}/releases/latest`

export const OTA_BASE_URL =
  process.env.NEXT_PUBLIC_OTA_BASE_URL?.trim().replace(/\/+$/, '') ||
  'https://ota.flow.boooom.cn'
const OTA_RELEASE_CHANNEL = 'stable'
const OTA_RELEASE_PLATFORM = 'windows'
const OTA_RELEASE_ARCH = 'x86_64'
const OTA_FETCH_TIMEOUT_MS = 6000

export function buildOtaLatestReleaseUrl(): string {
  const params = new URLSearchParams({
    channel: OTA_RELEASE_CHANNEL,
    platform: OTA_RELEASE_PLATFORM,
    arch: OTA_RELEASE_ARCH,
  })
  return `${OTA_BASE_URL}/api/public/releases/latest?${params.toString()}`
}

function buildOtaArtifactUrl(filename: string): string {
  return `${OTA_BASE_URL}/ota/${OTA_RELEASE_CHANNEL}/${OTA_RELEASE_PLATFORM}/${OTA_RELEASE_ARCH}/${encodeURIComponent(filename)}`
}

export type ReleaseDownloadSource = 'ota' | 'github'

export type GithubReleaseInfo = {
  version: string
  tag: string
  downloadUrl: string
  releaseUrl: string
  fileName: string
  fileSizeText: string
  publishedDate: string
  stars: number | null
  source: ReleaseDownloadSource
  isDirectDownload: boolean
  loading: boolean
}

type OtaLatestReleaseResponse = {
  version?: string
  publishedAt?: string
  files?: string[]
}

type NormalizedAsset = {
  name: string
  size?: number
  downloadUrl: string
}

type GithubReleaseApiAsset = {
  name?: string
  size?: number
  browser_download_url?: string
}

type GithubReleaseApiResponse = {
  tag_name?: string
  html_url?: string
  published_at?: string
  assets?: GithubReleaseApiAsset[]
}

type GithubRepoApiResponse = {
  stargazers_count?: number
}

type UnghAsset = {
  name?: string
  size?: number
  downloadUrl?: string
}

type UnghReleaseApiResponse = {
  release?: {
    tag?: string
    publishedAt?: string
    assets?: UnghAsset[]
  }
}

type UnghRepoApiResponse = {
  repo?: {
    stars?: number
  }
}

const CACHE_TTL_MS = 10 * 60 * 1000

function defaultReleaseInfo(repo: string): GithubReleaseInfo {
  const latestUrl = `https://github.com/${repo}/releases/latest`
  return {
    version: '',
    tag: '',
    downloadUrl: latestUrl,
    releaseUrl: latestUrl,
    fileName: '',
    fileSizeText: '',
    publishedDate: '',
    stars: null,
    source: 'github',
    isDirectDownload: false,
    loading: true,
  }
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(1)} MB`
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function fileNameFromUrl(url?: string): string {
  if (!url) return ''
  try {
    const clean = url.split('?')[0]
    const last = clean.split('/').pop() || ''
    return decodeURIComponent(last)
  } catch {
    return ''
  }
}

function pickWindowsBinary(assets?: NormalizedAsset[]): NormalizedAsset | undefined {
  if (!assets || assets.length === 0) return undefined
  return (
    assets.find((a) => /-setup\.exe$/i.test(a.name)) ||
    assets.find((a) => /\.exe$/i.test(a.name)) ||
    assets.find((a) => /\.zip$/i.test(a.name)) ||
    assets.find((a) => /\.msi$/i.test(a.name))
  )
}

function cacheKey(repo: string, preferOta: boolean): string {
  return `boomflow_gh_release_v4_${preferOta ? 'ota' : 'gh'}_${repo}`
}

function readCachedRelease(repo: string, preferOta: boolean): GithubReleaseInfo | null {
  try {
    const raw = window.sessionStorage.getItem(cacheKey(repo, preferOta))
    if (!raw) return null
    const parsed = JSON.parse(raw) as { expiresAt: number; data: GithubReleaseInfo }
    if (Date.now() > parsed.expiresAt) return null
    return {
      ...parsed.data,
      source: parsed.data.source === 'ota' ? 'ota' : 'github',
      loading: false,
    }
  } catch {
    return null
  }
}

function writeCachedRelease(repo: string, preferOta: boolean, data: GithubReleaseInfo) {
  try {
    window.sessionStorage.setItem(
      cacheKey(repo, preferOta),
      JSON.stringify({ expiresAt: Date.now() + CACHE_TTL_MS, data })
    )
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function applyReleaseFields(
  target: GithubReleaseInfo,
  repo: string,
  tag: string,
  releaseUrl: string,
  publishedIso: string | undefined,
  assets: NormalizedAsset[]
): boolean {
  let updated = false
  const cleanTag = tag.trim()
  if (cleanTag) {
    target.tag = cleanTag
    target.version = cleanTag.replace(/^v/i, '')
    target.releaseUrl = releaseUrl || `https://github.com/${repo}/releases/tag/${cleanTag}`
    updated = true
  }
  const formattedDate = formatDate(publishedIso)
  if (formattedDate) {
    target.publishedDate = formattedDate
  }
  const asset = pickWindowsBinary(assets)
  if (asset?.downloadUrl) {
    target.downloadUrl = asset.downloadUrl
    target.fileName = asset.name
    target.fileSizeText = formatFileSize(asset.size)
    target.isDirectDownload = true
    updated = true
  }
  return updated
}

async function fetchReleaseFromUngh(
  repo: string,
  target: GithubReleaseInfo
): Promise<boolean> {
  try {
    const res = await fetch(`https://ungh.cc/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return false
    const data = (await res.json()) as UnghReleaseApiResponse
    const rel = data.release
    if (!rel) return false
    const assets: NormalizedAsset[] = (rel.assets || [])
      .filter((a): a is UnghAsset & { downloadUrl: string } => Boolean(a.downloadUrl))
      .map((a) => ({
        name: a.name || fileNameFromUrl(a.downloadUrl),
        size: a.size,
        downloadUrl: a.downloadUrl,
      }))
    return applyReleaseFields(target, repo, rel.tag || '', '', rel.publishedAt, assets)
  } catch {
    return false
  }
}

async function fetchRepoStarsFromUngh(repo: string): Promise<number | null> {
  try {
    const res = await fetch(`https://ungh.cc/repos/${repo}`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = (await res.json()) as UnghRepoApiResponse
    return typeof data.repo?.stars === 'number' ? data.repo.stars : null
  } catch {
    return null
  }
}

async function fetchReleaseFromGithubApi(
  repo: string,
  target: GithubReleaseInfo
): Promise<boolean> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) return false
    const data = (await res.json()) as GithubReleaseApiResponse
    const assets: NormalizedAsset[] = (data.assets || [])
      .filter(
        (a): a is GithubReleaseApiAsset & { browser_download_url: string } =>
          Boolean(a.browser_download_url)
      )
      .map((a) => ({
        name: a.name || fileNameFromUrl(a.browser_download_url),
        size: a.size,
        downloadUrl: a.browser_download_url,
      }))
    return applyReleaseFields(
      target,
      repo,
      data.tag_name || '',
      data.html_url || '',
      data.published_at,
      assets
    )
  } catch {
    return false
  }
}

async function fetchRepoStarsFromGithubApi(repo: string): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) return null
    const data = (await res.json()) as GithubRepoApiResponse
    return typeof data.stargazers_count === 'number' ? data.stargazers_count : null
  } catch {
    return null
  }
}

async function fetchReleaseFromOta(
  repo: string,
  target: GithubReleaseInfo
): Promise<boolean> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller
    ? setTimeout(() => controller.abort(), OTA_FETCH_TIMEOUT_MS)
    : null
  try {
    const res = await fetch(buildOtaLatestReleaseUrl(), {
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    })
    if (!res.ok) return false
    const data = (await res.json()) as OtaLatestReleaseResponse
    const assets: NormalizedAsset[] = (data.files || [])
      .filter((file): file is string => typeof file === 'string' && file.trim().length > 0)
      .map((file) => {
        const trimmed = file.trim()
        return {
          name: trimmed,
          downloadUrl: buildOtaArtifactUrl(trimmed),
        }
      })
    const asset = pickWindowsBinary(assets)
    if (!asset?.downloadUrl) return false
    const rawVersion = data.version?.trim() || ''
    const tag = rawVersion ? (/^v/i.test(rawVersion) ? rawVersion : `v${rawVersion}`) : ''
    const updated = applyReleaseFields(target, repo, tag, '', data.publishedAt, [asset])
    if (updated) {
      target.source = 'ota'
    }
    return updated
  } catch {
    return false
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

type ReleaseListener = (info: GithubReleaseInfo) => void

type InflightEntry = {
  latest: GithubReleaseInfo
  hasUpdate: boolean
  listeners: Set<ReleaseListener>
}

const inflightMap = new Map<string, InflightEntry>()

function requestKey(repo: string, preferOta: boolean): string {
  return `${preferOta ? 'ota' : 'gh'}:${repo}`
}

async function resolveReleaseInfo(
  repo: string,
  preferOta: boolean,
  target: GithubReleaseInfo
): Promise<boolean> {
  if (preferOta && (await fetchReleaseFromOta(repo, target))) {
    return true
  }
  // GitHub fallback (or primary when OTA is disabled):
  // api.github.com first to avoid ungh.cc CDN lag, ungh.cc when rate-limited or unreachable.
  if (await fetchReleaseFromGithubApi(repo, target)) {
    return true
  }
  return fetchReleaseFromUngh(repo, target)
}

async function resolveRepoStars(repo: string): Promise<number | null> {
  // ungh.cc primary to save unauthenticated GitHub API quota, api.github.com fallback.
  const unghStars = await fetchRepoStarsFromUngh(repo)
  if (unghStars !== null) return unghStars
  return fetchRepoStarsFromGithubApi(repo)
}

function subscribeRepoReleaseInfo(
  repo: string,
  preferOta: boolean,
  listener: ReleaseListener
): () => void {
  const key = requestKey(repo, preferOta)
  let active = true
  const safeListener: ReleaseListener = (info) => {
    if (active) listener(info)
  }

  const existing = inflightMap.get(key)
  if (existing) {
    existing.listeners.add(safeListener)
    if (existing.hasUpdate) {
      const snapshot = existing.latest
      queueMicrotask(() => safeListener(snapshot))
    }
    return () => {
      active = false
      existing.listeners.delete(safeListener)
    }
  }

  if (typeof window !== 'undefined') {
    const cached = readCachedRelease(repo, preferOta)
    if (cached) {
      queueMicrotask(() => safeListener(cached))
      return () => {
        active = false
      }
    }
  }

  const result = defaultReleaseInfo(repo)
  const entry: InflightEntry = {
    latest: result,
    hasUpdate: false,
    listeners: new Set([safeListener]),
  }
  inflightMap.set(key, entry)

  let releaseDone = false
  let fetchedAny = false

  const emit = () => {
    const snapshot: GithubReleaseInfo = { ...result }
    entry.latest = snapshot
    entry.hasUpdate = true
    if (releaseDone && fetchedAny && typeof window !== 'undefined') {
      writeCachedRelease(repo, preferOta, snapshot)
    }
    entry.listeners.forEach((fn) => fn(snapshot))
  }

  // Emit release and star updates independently so slow/blocked GitHub star endpoints
  // do not delay the self-hosted OTA download link.
  const releasePromise = resolveReleaseInfo(repo, preferOta, result).then((ok) => {
    releaseDone = true
    result.loading = false
    if (ok) fetchedAny = true
    emit()
  })

  const starsPromise = resolveRepoStars(repo).then((stars) => {
    if (stars !== null) {
      result.stars = stars
      fetchedAny = true
      emit()
    }
  })

  Promise.all([releasePromise, starsPromise]).finally(() => {
    inflightMap.delete(key)
  })

  return () => {
    active = false
    entry.listeners.delete(safeListener)
  }
}

export function useRepoLatestRelease(repo: string, preferOta = false): GithubReleaseInfo {
  const [info, setInfo] = useState<GithubReleaseInfo>(() => defaultReleaseInfo(repo))

  useEffect(() => {
    return subscribeRepoReleaseInfo(repo, preferOta, setInfo)
  }, [repo, preferOta])

  return info
}

export function useLatestGithubRelease(): GithubReleaseInfo {
  return useRepoLatestRelease(GITHUB_REPO, true)
}

export function useLatestMcpRelease(): GithubReleaseInfo {
  return useRepoLatestRelease(GITHUB_MCP_REPO, false)
}
