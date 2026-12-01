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

function pickWindowsBinary(assets?: GithubReleaseApiAsset[]): GithubReleaseApiAsset | undefined {
  if (!assets || assets.length === 0) return undefined
  return (
    assets.find((a) => /-setup\.exe$/i.test(a.name || '')) ||
    assets.find((a) => /\.exe$/i.test(a.name || '')) ||
    assets.find((a) => /\.zip$/i.test(a.name || '')) ||
    assets.find((a) => /\.msi$/i.test(a.name || ''))
  )
}

function cacheKey(repo: string): string {
  return `boomflow_gh_release_v1_${repo}`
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

    const [releaseRes, repoRes] = await Promise.allSettled([
      fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ])

    let fetchedAny = false

    if (releaseRes.status === 'fulfilled' && releaseRes.value.ok) {
      try {
        const data = (await releaseRes.value.json()) as GithubReleaseApiResponse
        const tag = (data.tag_name || '').trim()
        if (tag) {
          result.tag = tag
          result.version = tag.replace(/^v/i, '')
          fetchedAny = true
        }
        if (data.html_url) {
          result.releaseUrl = data.html_url
        }
        result.publishedDate = formatDate(data.published_at)

        const asset = pickWindowsBinary(data.assets)
        if (asset?.browser_download_url) {
          result.downloadUrl = asset.browser_download_url
          result.fileName = asset.name || ''
          result.fileSizeText = formatFileSize(asset.size)
          result.isDirectDownload = true
        }
      } catch {
        // Keep safe fallback URL
      }
    }

    if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
      try {
        const repoData = (await repoRes.value.json()) as GithubRepoApiResponse
        if (typeof repoData.stargazers_count === 'number') {
          result.stars = repoData.stargazers_count
          fetchedAny = true
        }
      } catch {
        // Ignore
      }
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
