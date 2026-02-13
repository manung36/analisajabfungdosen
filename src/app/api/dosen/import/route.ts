import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { data } = await request.json()

    const results = await Promise.all(
      data.map(async (item: any) => {
        try {
          // Check if NIP already exists
          const existing = await prisma.dosen.findUnique({
            where: { nip: item.nip }
          })

          if (existing) {
            // Update existing
            return await prisma.dosen.update({
              where: { nip: item.nip },
              data: {
                nama: item.nama,
                email: item.email,
                noHp: item.noHp,
                prodi: item.prodi,
                fakultas: item.fakultas,
                jabatanFungsional: item.jabatanFungsional,
                golongan: item.golongan
              }
            })
          } else {
            // Create new
            return await prisma.dosen.create({
              data: {
                nip: item.nip,
                nama: item.nama,
                email: item.email,
                noHp: item.noHp,
                prodi: item.prodi,
                fakultas: item.fakultas,
                jabatanFungsional: item.jabatanFungsional,
                golongan: item.golongan,
                sertifikatMengajar: false,
                sertifikatKompetensi: false
              }
            })
          }
        } catch (error) {
          console.error(`Error processing NIP ${item.nip}:`, error)
          return null
        }
      })
    )

    const successCount = results.filter(r => r !== null).length
    const failCount = results.length - successCount

    return NextResponse.json({
      success: true,
      imported: successCount,
      failed: failCount
    })
  } catch (error) {
    console.error('Error importing dosen:', error)
    return NextResponse.json(
      { error: 'Failed to import dosen' },
      { status: 500 }
    )
  }
}
