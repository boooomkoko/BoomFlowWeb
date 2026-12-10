"use client"

import { useEffect, useState } from 'react'

export const GITHUB_REPO =
  process.env.NEXT_PUBLIC_GITHUB_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'HappyZK/BoomFlow'

export const GITHUB_MCP_REPO =
  process.env.NEXT_PUBLIC_GITHUB_MCP_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'HappyZK/boomflow-cadence-mcp'

export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`
export const GITHUB_LATEST_RELEASE_URL = `${GITHUB_REPO_URL}/releases/latest`
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`
export const GITHUB_LICENSE_URL = `${GITHUB_REPO_URL}/blob/main/LICENSE`
export const GITHUB_OTA_DOCS_URL = `${GITHUB_REPO_URL}/blob/main/Frontend/docs/resource-ota.md`

export const GITHUB_MCP_REPO_URL = `https://github.com/${GITHUB_MCP_REPO}`
export const GITHUB_MCP_RELEASES_URL = `${GITHUB_MCP_REPO_URL}/releases`
export const GITHUB_MCP_LATEST_RELEASE_URL = `${GITHUB_MCP_REPO_URL}/releases/latest`

export type GithubReleaseInfo = {
  version: string
  tag: string
  downloadUrl: string
  releaseUrl: string
  fileName: string
  fileSizeText: string
  publishedDate: string
  stars: number | null
  isDirectDownload: boolean
  loading: boolean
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

function cacheKey(repo: string): string {
  return `boomflow_gh_release_v3_${repo}`
}

function readCachedRelease(repo: string): GithubReleaseInfo | null {
  try {
    const raw = window.sessionStorage.getItem(cacheKey(repo))
    if (!raw) return null
    const parsed = JSON.parse(raw) as { expiresAt: number; data: GithubReleaseInfo }
    if (Date.now() > parsed.expiresAt) return null
    return { ...parsed.data, loading: false }
  } catch {
    return null
  }
}

function writeCachedRelease(repo: string, data: GithubReleaseInfo) {
  try {
    window.sessionStorage.setItem(
      cacheKey(repo),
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

const inflightMap = new Map<string, Promise<GithubReleaseInfo>>()

async function fetchRepoReleaseInfo(repo: string): Promise<GithubReleaseInfo> {
  if (typeof window !== 'undefined') {
    const cached = readCachedRelease(repo)
    if (cached) return cached
  }

  const existing = inflightMap.get(repo)
  if (existing) return existing

  const promise = (async () => {
    const result: GithubReleaseInfo = {
      ...defaultReleaseInfo(repo),
      loading: false,
    }

    // Release: api.github.com primary (real-time, avoids ungh.cc multi-hour CDN cache lag),
    //          ungh.cc fallback when GitHub API is rate-limited (403) or unreachable.
    // Stars:   ungh.cc primary (saves half of GitHub API unauthenticated IP quota),
    //          api.github.com fallback when ungh.cc is unavailable.
    const [githubReleaseOk, unghStars] = await Promise.all([
      fetchReleaseFromGithubApi(repo, result),
      fetchRepoStarsFromUngh(repo),
    ])

    let fetchedAny = githubReleaseOk
    if (unghStars !== null) {
      result.stars = unghStars
      fetchedAny = true
    }

    const fallbackTasks: Promise<void>[] = []
    if (!githubReleaseOk) {
      fallbackTasks.push(
        fetchReleaseFromUngh(repo, result).then((ok) => {
          if (ok) fetchedAny = true
        })
      )
    }
    if (unghStars === null) {
      fallbackTasks.push(
        fetchRepoStarsFromGithubApi(repo).then((stars) => {
          if (stars !== null) {
            result.stars = stars
            fetchedAny = true
          }
        })
      )
    }
    if (fallbackTasks.length > 0) {
      await Promise.all(fallbackTasks)
    }

    if (fetchedAny && typeof window !== 'undefined') {
      writeCachedRelease(repo, result)
    }

    return result
  })().finally(() => {
    inflightMap.delete(repo)
  })

  inflightMap.set(repo, promise)
  return promise
}

export function useRepoLatestRelease(repo: string): GithubReleaseInfo {
  const [info, setInfo] = useState<GithubReleaseInfo>(() => defaultReleaseInfo(repo))

  useEffect(() => {
    let active = true
    fetchRepoReleaseInfo(repo).then((next) => {
      if (active) setInfo(next)
    })
    return () => {
      active = false
    }
  }, [repo])

  return info
}

export function useLatestGithubRelease(): GithubReleaseInfo {
  return useRepoLatestRelease(GITHUB_REPO)
}

export function useLatestMcpRelease(): GithubReleaseInfo {
  return useRepoLatestRelease(GITHUB_MCP_REPO)
}
