import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const dosen = await prisma.dosen.findUnique({
      where: { id: params.id }
    })

    if (!dosen) {
      return NextResponse.json(
        { error: 'Dosen not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(dosen)
  } catch (error) {
    console.error('Error fetching dosen:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dosen' },
      { status: 500 }
    )
  }
}
