"use client"

import { Download, FolderArchive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GitHubIcon } from '@/components/github-icon'
import { cn } from '@/lib/utils'
import type { GithubReleaseInfo } from '@/lib/github-release'

type DownloadButtonsProps = {
  release: GithubReleaseInfo
  layout?: 'row' | 'card'
  className?: string
}

export function DownloadButtons({
  release,
  layout = 'row',
  className,
}: DownloadButtonsProps) {
  const otaDirect = release.isOtaDirectDownload || release.isDirectDownload
  const githubDirect = release.isGithubDirectDownload
  const portableDirect = release.isPortableDirectDownload

  if (layout === 'card') {
    return (
      <div className={cn('space-y-3', className)}>
        <Button
          size="lg"
          className="w-full h-12 text-base font-medium cursor-pointer gap-2 shadow-md shadow-primary/15"
          asChild
        >
          <a
            href={release.otaDownloadUrl}
            target={otaDirect ? undefined : '_blank'}
            rel={otaDirect ? undefined : 'noopener noreferrer'}
            title={
              release.otaFileName
                ? `国内服务器直连下载 ${release.otaFileName}`
                : '通过国内服务器高速下载 Windows 安装包'
            }
          >
            <Download className="h-5 w-5 shrink-0" />
            <span>
              {release.tag ? `国内服务器下载 (${release.tag})` : '国内服务器下载'}
            </span>
            <span className="rounded-full bg-primary-foreground/18 px-2 py-0.5 text-[11px] font-medium leading-none">
              推荐
            </span>
          </a>
        </Button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            variant="outline"
            size="lg"
            className="w-full h-11 text-sm font-medium cursor-pointer bg-background/80 gap-2"
            asChild
          >
            <a
              href={release.githubDownloadUrl}
              target={githubDirect ? undefined : '_blank'}
              rel={githubDirect ? undefined : 'noopener noreferrer'}
              title={
                release.githubFileName
                  ? `通过 GitHub Releases 下载 ${release.githubFileName}`
                  : '通过 GitHub Releases 下载 Windows 安装包'
              }
            >
              <GitHubIcon className="h-4 w-4 shrink-0" />
              <span>GitHub 下载</span>
              {release.githubFileSizeText ? (
                <span className="text-xs font-normal text-muted-foreground">
                  {release.githubFileSizeText}
                </span>
              ) : null}
            </a>
          </Button>

          <Button
            variant="outline"
            size="lg"
            className="w-full h-11 text-sm font-medium cursor-pointer bg-background/80 gap-2"
            asChild
          >
            <a
              href={release.portableDownloadUrl}
              target={portableDirect ? undefined : '_blank'}
              rel={portableDirect ? undefined : 'noopener noreferrer'}
              title={
                release.portableFileName
                  ? `免安装便携版：${release.portableFileName}（GitHub Releases）`
                  : '免安装便携版 ZIP（解压即用，通过 GitHub Releases 下载）'
              }
            >
              <FolderArchive className="h-4 w-4 shrink-0" />
              <span>便携版下载</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-normal text-muted-foreground leading-none">
                {release.portableFileSizeText || '免安装 ZIP'}
              </span>
            </a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center',
        className
      )}
    >
      <Button
        size="lg"
        className="h-12 px-6 text-base font-medium cursor-pointer shadow-md shadow-primary/15 gap-2"
        asChild
      >
        <a
          href={release.otaDownloadUrl}
          target={otaDirect ? undefined : '_blank'}
          rel={otaDirect ? undefined : 'noopener noreferrer'}
          title={
            release.otaFileName
              ? `国内服务器直连下载 ${release.otaFileName}`
              : '通过国内服务器高速下载 Windows 安装包'
          }
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>国内服务器下载</span>
          {release.tag ? (
            <span className="rounded-full bg-primary-foreground/18 px-2 py-0.5 text-[11px] font-mono font-semibold leading-none">
              {release.tag}
            </span>
          ) : null}
        </a>
      </Button>

      <Button
        variant="outline"
        size="lg"
        className="h-12 px-6 text-base font-medium cursor-pointer bg-background/80 backdrop-blur-sm gap-2"
        asChild
      >
        <a
          href={release.githubDownloadUrl}
          target={githubDirect ? undefined : '_blank'}
          rel={githubDirect ? undefined : 'noopener noreferrer'}
          title={
            release.githubFileName
              ? `通过 GitHub Releases 下载 ${release.githubFileName}`
              : '通过 GitHub Releases 下载 Windows 安装包'
          }
        >
          <GitHubIcon className="h-4 w-4 shrink-0" />
          <span>GitHub 下载</span>
        </a>
      </Button>

      <Button
        variant="outline"
        size="lg"
        className="h-12 px-6 text-base font-medium cursor-pointer bg-background/80 backdrop-blur-sm gap-2"
        asChild
      >
        <a
          href={release.portableDownloadUrl}
          target={portableDirect ? undefined : '_blank'}
          rel={portableDirect ? undefined : 'noopener noreferrer'}
          title={
            release.portableFileName
              ? `免安装便携版：${release.portableFileName}（GitHub Releases）`
              : '免安装便携版 ZIP（解压即用，通过 GitHub Releases 下载）'
          }
        >
          <FolderArchive className="h-4 w-4 shrink-0" />
          <span>便携版下载</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground leading-none">
            免安装
          </span>
        </a>
      </Button>
    </div>
  )
}
