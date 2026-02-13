import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const [
      totalDosen,
      asistenAhli,
      lektor,
      lektorKepala,
      guruBesar,
      sertifikatMengajar,
      sertifikatKompetensi
    ] = await Promise.all([
      prisma.dosen.count(),
      prisma.dosen.count({ where: { jabatanFungsional: 'AsistenAhli' } }),
      prisma.dosen.count({ where: { jabatanFungsional: 'Lektor' } }),
      prisma.dosen.count({ where: { jabatanFungsional: 'LektorKepala' } }),
      prisma.dosen.count({ where: { jabatanFungsional: 'GuruBesar' } }),
      prisma.dosen.count({ where: { sertifikatMengajar: true } }),
      prisma.dosen.count({ where: { sertifikatKompetensi: true } })
    ])

    const jabatanStats = [
      { name: 'Asisten Ahli', count: asistenAhli },
      { name: 'Lektor', count: lektor },
      { name: 'Lektor Kepala', count: lektorKepala },
      { name: 'Guru Besar', count: guruBesar }
    ]

    const sertifikatStats = [
      { name: 'Sertifikat Mengajar', count: sertifikatMengajar },
      { name: 'Sertifikat Kompetensi', count: sertifikatKompetensi }
    ]

    return NextResponse.json({
      totalDosen,
      totalSertifikatMengajar: sertifikatMengajar,
      totalSertifikatKompetensi: sertifikatKompetensi,
      jabatanStats,
      sertifikatStats
    })
  } catch (error) {
    console.error('Error fetching laporan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch laporan' },
      { status: 500 }
    )
  }
}
