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
const GITHUB_FETCH_TIMEOUT_MS = 8000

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
  /** China self-hosted OTA installer URL (falls back to downloadUrl when OTA is unreachable) */
  otaDownloadUrl: string
  otaFileName: string
  isOtaDirectDownload: boolean
  /** GitHub Releases Windows installer URL (falls back to releaseUrl when direct asset is unavailable) */
  githubDownloadUrl: string
  githubFileName: string
  githubFileSizeText: string
  isGithubDirectDownload: boolean
  /** GitHub Releases portable ZIP URL (falls back to releaseUrl when portable asset is not yet published) */
  portableDownloadUrl: string
  portableFileName: string
  portableFileSizeText: string
  isPortableDirectDownload: boolean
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

type ResolvedSourceRelease = {
  tag: string
  version: string
  releaseUrl: string
  publishedDate: string
  installer?: NormalizedAsset
  portable?: NormalizedAsset
  binary?: NormalizedAsset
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
    otaDownloadUrl: latestUrl,
    otaFileName: '',
    isOtaDirectDownload: false,
    githubDownloadUrl: latestUrl,
    githubFileName: '',
    githubFileSizeText: '',
    isGithubDirectDownload: false,
    portableDownloadUrl: latestUrl,
    portableFileName: '',
    portableFileSizeText: '',
    isPortableDirectDownload: false,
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

function normalizeTag(raw?: string): { tag: string; version: string } {
  const clean = String(raw || '').trim()
  if (!clean) return { tag: '', version: '' }
  const version = clean.replace(/^v/i, '')
  const tag = /^v/i.test(clean) ? clean : `v${version}`
  return { tag, version }
}

function compareSemverCore(left: string, right: string): number {
  const parse = (raw: string) => {
    const core = raw.trim().replace(/^v/i, '').split('+')[0] || ''
    const [numPart, prePart] = core.split('-', 2)
    const nums = numPart.split('.').map((seg) => Number.parseInt(seg, 10) || 0)
    return { nums, pre: prePart || '' }
  }
  const l = parse(left)
  const r = parse(right)
  const maxLen = Math.max(l.nums.length, r.nums.length)
  for (let i = 0; i < maxLen; i += 1) {
    const diff = (l.nums[i] || 0) - (r.nums[i] || 0)
    if (diff !== 0) return diff
  }
  if (!l.pre && r.pre) return 1
  if (l.pre && !r.pre) return -1
  return l.pre.localeCompare(r.pre)
}

function pickWindowsInstaller(assets?: NormalizedAsset[]): NormalizedAsset | undefined {
  if (!assets || assets.length === 0) return undefined
  return (
    assets.find((a) => /-setup\.exe$/i.test(a.name)) ||
    assets.find((a) => /\.exe$/i.test(a.name)) ||
    assets.find((a) => /\.msi$/i.test(a.name))
  )
}

function pickWindowsPortable(assets?: NormalizedAsset[]): NormalizedAsset | undefined {
  if (!assets || assets.length === 0) return undefined
  return (
    assets.find((a) => /-portable\.zip$/i.test(a.name)) ||
    assets.find((a) => /portable.*\.zip$/i.test(a.name))
  )
}

function pickWindowsBinary(assets?: NormalizedAsset[]): NormalizedAsset | undefined {
  if (!assets || assets.length === 0) return undefined
  return (
    pickWindowsInstaller(assets) ||
    assets.find((a) => /\.zip$/i.test(a.name))
  )
}

function cacheKey(repo: string, preferOta: boolean): string {
  return `boomflow_gh_release_v5_${preferOta ? 'ota' : 'gh'}_${repo}`
}

function readCachedRelease(repo: string, preferOta: boolean): GithubReleaseInfo | null {
  try {
    const raw = window.sessionStorage.getItem(cacheKey(repo, preferOta))
    if (!raw) return null
    const parsed = JSON.parse(raw) as { expiresAt: number; data: GithubReleaseInfo }
    if (Date.now() > parsed.expiresAt) return null
    const fallback = defaultReleaseInfo(repo)
    return {
      ...fallback,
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

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    return await fetch(url, {
      ...init,
      signal: controller?.signal,
    })
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

function buildSourceRelease(
  repo: string,
  rawTag: string | undefined,
  explicitReleaseUrl: string | undefined,
  publishedIso: string | undefined,
  assets: NormalizedAsset[]
): ResolvedSourceRelease | null {
  const { tag, version } = normalizeTag(rawTag)
  const installer = pickWindowsInstaller(assets)
  const portable = pickWindowsPortable(assets)
  const binary = pickWindowsBinary(assets)
  if (!tag && !binary && !portable) {
    return null
  }
  const releaseUrl =
    explicitReleaseUrl?.trim() ||
    (tag ? `https://github.com/${repo}/releases/tag/${tag}` : `https://github.com/${repo}/releases/latest`)
  return {
    tag,
    version,
    releaseUrl,
    publishedDate: formatDate(publishedIso),
    installer,
    portable,
    binary,
  }
}

async function fetchReleaseFromUngh(repo: string): Promise<ResolvedSourceRelease | null> {
  try {
    const res = await fetchWithTimeout(
      `https://ungh.cc/repos/${repo}/releases/latest`,
      { headers: { Accept: 'application/json' } },
      GITHUB_FETCH_TIMEOUT_MS
    )
    if (!res.ok) return null
    const data = (await res.json()) as UnghReleaseApiResponse
    const rel = data.release
    if (!rel) return null
    const assets: NormalizedAsset[] = (rel.assets || [])
      .filter((a): a is UnghAsset & { downloadUrl: string } => Boolean(a.downloadUrl))
      .map((a) => ({
        name: a.name || fileNameFromUrl(a.downloadUrl),
        size: a.size,
        downloadUrl: a.downloadUrl,
      }))
    return buildSourceRelease(repo, rel.tag, '', rel.publishedAt, assets)
  } catch {
    return null
  }
}

async function fetchRepoStarsFromUngh(repo: string): Promise<number | null> {
  try {
    const res = await fetchWithTimeout(
      `https://ungh.cc/repos/${repo}`,
      { headers: { Accept: 'application/json' } },
      GITHUB_FETCH_TIMEOUT_MS
    )
    if (!res.ok) return null
    const data = (await res.json()) as UnghRepoApiResponse
    return typeof data.repo?.stars === 'number' ? data.repo.stars : null
  } catch {
    return null
  }
}

async function fetchReleaseFromGithubApi(repo: string): Promise<ResolvedSourceRelease | null> {
  try {
    const res = await fetchWithTimeout(
      `https://api.github.com/repos/${repo}/releases/latest`,
      { headers: { Accept: 'application/vnd.github+json' } },
      GITHUB_FETCH_TIMEOUT_MS
    )
    if (!res.ok) return null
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
    return buildSourceRelease(repo, data.tag_name, data.html_url, data.published_at, assets)
  } catch {
    return null
  }
}

async function fetchRepoStarsFromGithubApi(repo: string): Promise<number | null> {
  try {
    const res = await fetchWithTimeout(
      `https://api.github.com/repos/${repo}`,
      { headers: { Accept: 'application/vnd.github+json' } },
      GITHUB_FETCH_TIMEOUT_MS
    )
    if (!res.ok) return null
    const data = (await res.json()) as GithubRepoApiResponse
    return typeof data.stargazers_count === 'number' ? data.stargazers_count : null
  } catch {
    return null
  }
}

async function fetchReleaseFromOta(repo: string): Promise<ResolvedSourceRelease | null> {
  try {
    const res = await fetchWithTimeout(
      buildOtaLatestReleaseUrl(),
      { headers: { Accept: 'application/json' } },
      OTA_FETCH_TIMEOUT_MS
    )
    if (!res.ok) return null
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
    const installer = pickWindowsBinary(assets)
    if (!installer?.downloadUrl) return null
    return buildSourceRelease(repo, data.version, '', data.publishedAt, [installer])
  } catch {
    return null
  }
}

async function resolveGithubRelease(repo: string): Promise<ResolvedSourceRelease | null> {
  // api.github.com first to avoid ungh.cc CDN lag, ungh.cc when rate-limited or unreachable.
  const fromApi = await fetchReleaseFromGithubApi(repo)
  if (fromApi) return fromApi
  return fetchReleaseFromUngh(repo)
}

function mergeResolvedReleases(
  repo: string,
  otaRelease: ResolvedSourceRelease | null,
  githubRelease: ResolvedSourceRelease | null,
  stars: number | null,
  loading: boolean
): GithubReleaseInfo {
  const base = defaultReleaseInfo(repo)
  const latestUrl = `https://github.com/${repo}/releases/latest`

  let primaryMeta: ResolvedSourceRelease | null = null
  if (otaRelease && githubRelease) {
    if (
      githubRelease.version &&
      otaRelease.version &&
      compareSemverCore(githubRelease.version, otaRelease.version) > 0
    ) {
      primaryMeta = githubRelease
    } else {
      primaryMeta = otaRelease
    }
  } else {
    primaryMeta = otaRelease || githubRelease
  }

  const tag = primaryMeta?.tag || ''
  const version = primaryMeta?.version || ''
  const releaseUrl =
    githubRelease?.releaseUrl ||
    otaRelease?.releaseUrl ||
    (tag ? `https://github.com/${repo}/releases/tag/${tag}` : latestUrl)
  const publishedDate = primaryMeta?.publishedDate || githubRelease?.publishedDate || otaRelease?.publishedDate || ''

  const ghBinary = githubRelease?.installer || githubRelease?.binary
  const ghPortable = githubRelease?.portable
  const otaBinary = otaRelease?.installer || otaRelease?.binary

  const githubDownloadUrl = ghBinary?.downloadUrl || releaseUrl
  const githubFileName = ghBinary?.name || ''
  const githubFileSizeText = formatFileSize(ghBinary?.size)
  const isGithubDirectDownload = Boolean(ghBinary?.downloadUrl)

  const portableDownloadUrl = ghPortable?.downloadUrl || releaseUrl
  const portableFileName = ghPortable?.name || ''
  const portableFileSizeText = formatFileSize(ghPortable?.size)
  const isPortableDirectDownload = Boolean(ghPortable?.downloadUrl)

  const isOtaDirectDownload = Boolean(otaBinary?.downloadUrl)
  const otaDownloadUrl = otaBinary?.downloadUrl || githubDownloadUrl
  const otaFileName = otaBinary?.name || ''

  const source: ReleaseDownloadSource = isOtaDirectDownload ? 'ota' : 'github'
  const downloadUrl = isOtaDirectDownload ? otaDownloadUrl : githubDownloadUrl
  const isDirectDownload = isOtaDirectDownload || isGithubDirectDownload
  const fileName = (isOtaDirectDownload ? otaFileName : githubFileName) || githubFileName || otaFileName
  const fileSizeText = githubFileSizeText || formatFileSize(otaBinary?.size)

  return {
    ...base,
    version,
    tag,
    downloadUrl,
    releaseUrl,
    fileName,
    fileSizeText,
    publishedDate,
    stars,
    source,
    isDirectDownload,
    otaDownloadUrl,
    otaFileName,
    isOtaDirectDownload,
    githubDownloadUrl,
    githubFileName,
    githubFileSizeText,
    isGithubDirectDownload,
    portableDownloadUrl,
    portableFileName,
    portableFileSizeText,
    isPortableDirectDownload,
    loading,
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

  let otaRelease: ResolvedSourceRelease | null = null
  let githubRelease: ResolvedSourceRelease | null = null
  let stars: number | null = null
  let otaDone = !preferOta
  let githubDone = false
  let fetchedAny = false

  const initial = defaultReleaseInfo(repo)
  const entry: InflightEntry = {
    latest: initial,
    hasUpdate: false,
    listeners: new Set([safeListener]),
  }
  inflightMap.set(key, entry)

  const emit = () => {
    const allReleasesDone = otaDone && githubDone
    const hasPrimaryReady = Boolean(otaRelease || githubRelease) || allReleasesDone
    const snapshot = mergeResolvedReleases(
      repo,
      otaRelease,
      githubRelease,
      stars,
      !hasPrimaryReady
    )
    entry.latest = snapshot
    entry.hasUpdate = true
    if (allReleasesDone && fetchedAny && typeof window !== 'undefined') {
      writeCachedRelease(repo, preferOta, snapshot)
    }
    entry.listeners.forEach((fn) => fn(snapshot))
  }

  const tasks: Promise<unknown>[] = []

  if (preferOta) {
    tasks.push(
      fetchReleaseFromOta(repo).then((res) => {
        otaDone = true
        if (res) {
          otaRelease = res
          fetchedAny = true
        }
        emit()
      })
    )
  }

  tasks.push(
    resolveGithubRelease(repo).then((res) => {
      githubDone = true
      if (res) {
        githubRelease = res
        fetchedAny = true
      }
      emit()
    })
  )

  tasks.push(
    resolveRepoStars(repo).then((count) => {
      if (count !== null) {
        stars = count
        fetchedAny = true
        emit()
      }
    })
  )

  Promise.all(tasks).finally(() => {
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
