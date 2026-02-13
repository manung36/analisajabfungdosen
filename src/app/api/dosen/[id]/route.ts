import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await request.json()
    
    const dosen = await prisma.dosen.update({
      where: { id: params.id },
      data: {
        nip: data.nip,
        nama: data.nama,
        email: data.email,
        noHp: data.noHp,
        prodi: data.prodi,
        fakultas: data.fakultas,
        jabatanFungsional: data.jabatanFungsional,
        golongan: data.golongan,
        sertifikatMengajar: data.sertifikatMengajar,
        sertifikatKompetensi: data.sertifikatKompetensi
      }
    })

    return NextResponse.json(dosen)
  } catch (error) {
    console.error('Error updating dosen:', error)
    return NextResponse.json(
      { error: 'Failed to update dosen' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.dosen.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Dosen deleted successfully' })
  } catch (error) {
    console.error('Error deleting dosen:', error)
    return NextResponse.json(
      { error: 'Failed to delete dosen' },
      { status: 500 }
    )
  }
}
