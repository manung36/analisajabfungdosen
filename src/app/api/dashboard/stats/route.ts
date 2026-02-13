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

    return NextResponse.json({
      totalDosen,
      asistenAhli,
      lektor,
      lektorKepala,
      guruBesar,
      sertifikatMengajar,
      sertifikatKompetensi
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
