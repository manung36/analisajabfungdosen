import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { Jabatan } from '@prisma/client'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const jabatan = searchParams.get('jabatan') || ''

    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { nip: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (jabatan) {
      where.jabatanFungsional = jabatan as Jabatan
    }

    const [dosen, total] = await Promise.all([
      prisma.dosen.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.dosen.count({ where })
    ])

    return NextResponse.json({
      dosen,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching dosen:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dosen' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    
    const dosen = await prisma.dosen.create({
      data: {
        nip: data.nip,
        nama: data.nama,
        email: data.email,
        noHp: data.noHp,
        prodi: data.prodi,
        fakultas: data.fakultas,
        jabatanFungsional: data.jabatanFungsional as Jabatan,
        golongan: data.golongan,
        sertifikatMengajar: data.sertifikatMengajar || false,
        sertifikatKompetensi: data.sertifikatKompetensi || false
      }
    })

    return NextResponse.json(dosen)
  } catch (error) {
    console.error('Error creating dosen:', error)
    return NextResponse.json(
      { error: 'Failed to create dosen' },
      { status: 500 }
    )
  }
}
