import { NextResponse } from 'next/server'

const OTA_BASE = 'https://ota.flow.boooom.cn'

export async function GET() {
  try {
    const res = await fetch(
      `${OTA_BASE}/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64`,
      { next: { revalidate: 60 } }
    )

    if (!res.ok) {
      return NextResponse.json({ error: 'not found' }, { status: 404 })
    }

    const data = await res.json()

    const downloadUrl =
      data.files?.length > 0
        ? `${OTA_BASE}/ota/stable/windows/x86_64/${data.files[0]}`
        : null

    return NextResponse.json({
      version: data.version ?? null,
      downloadUrl,
    })
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 })
  }
}
