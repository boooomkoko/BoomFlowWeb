import {
  AlignCenterHorizontal,
  Boxes,
  Database,
  Droplet,
  Factory,
  FileOutput,
  FileSpreadsheet,
  GitCompareArrows,
  Keyboard,
  Package,
  Palette,
  Route,
  Ruler,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface PluginIconProps {
  id: string
  category?: string
  slot?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

function pickIconComponent(id: string, category?: string, slot?: string | null) {
  switch (id) {
    case 'boomflow.altium-dark-theme':
      return Palette
    case 'boomflow.ad-shortcuts-pack':
      return Keyboard
    case 'boomflow.jlc-hdi-fab-preset':
      return Factory
    case 'boomflow.ipc-class3-qa-profile':
      return ShieldCheck
    case 'boomflow.lcsc-smt-bom-template':
      return FileSpreadsheet
    case 'boomflow.quick-net-inspector':
      return Workflow
    case 'boomflow.trace-length-report':
      return Ruler
    case 'boomflow.refdes-align':
      return AlignCenterHorizontal
    case 'boomflow.diffpair-auto-detect':
      return Route
    case 'boomflow.teardrop-assistant':
      return Droplet
    case 'boomflow.capture-pdf-smart-export':
      return FileOutput
    case 'boomflow.erp-part-enricher':
      return Database
    case 'boomflow.bom-netlist-diff':
      return GitCompareArrows
    default:
      if (slot === 'colorTheme') return Palette
      if (slot === 'envShortcuts') return Keyboard
      if (slot === 'fabPreset') return Factory
      if (slot === 'qaProfile') return ShieldCheck
      if (slot === 'bomTemplate') return FileSpreadsheet
      if (category === 'webui') return Boxes
      return Package
  }
}

export function PluginIcon({ id, category, slot, size = 'sm', className }: PluginIconProps) {
  const Icon = pickIconComponent(id, category, slot)
  const sizeClass =
    size === 'lg'
      ? 'size-12 rounded-xl'
      : size === 'md'
        ? 'size-9 rounded-lg'
        : 'size-6 rounded-md'
  const iconSizeClass =
    size === 'lg' ? 'size-5' : size === 'md' ? 'size-4' : 'size-3.5'

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center border border-border/80 bg-muted/70 text-foreground/85 transition-colors',
        sizeClass,
        className
      )}
    >
      <Icon className={iconSizeClass} aria-hidden="true" />
    </span>
  )
}
