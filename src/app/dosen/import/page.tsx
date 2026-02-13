'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Upload, Check, X } from 'lucide-react'

interface PreviewData {
  nip: string
  nama: string
  email: string
  noHp: string
  prodi: string
  fakultas: string
  jabatanFungsional: string
  golongan: string
}

export default function ImportDosenPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<PreviewData[]>([])
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    setLoading(true)

    try {
      const data = await selectedFile.arrayBuffer()
      const workbook = XLSX.read(data)
      const worksheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(worksheet)

      const mappedData: PreviewData[] = jsonData.map((row: any) => ({
        nip: row.NIP?.toString() || '',
        nama: row.NAMA || '',
        email: row.EMAIL || row['EMAIL 1'] || '',
        noHp: row['NO HP'] || '',
        prodi: row.PRODI || '',
        fakultas: row.FAKULTAS || '',
        jabatanFungsional: row.FUNGSI || row['JENIS JAB'] || '',
        golongan: row.GOL || ''
      }))

      setPreview(mappedData.slice(0, 10)) // Preview 10 baris pertama
    } catch (error) {
      console.error('Error reading file:', error)
      alert('Gagal membaca file')
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!file) return

    setImporting(true)
    setProgress(0)

    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data)
      const worksheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(worksheet)

      const total = jsonData.length
      const batchSize = 100
      let processed = 0

      for (let i = 0; i < jsonData.length; i += batchSize) {
        const batch = jsonData.slice(i, i + batchSize)
        
        const mappedBatch = batch.map((row: any) => ({
          nip: row.NIP?.toString() || '',
          nama: row.NAMA || '',
          email: row.EMAIL || row['EMAIL 1'] || '',
          noHp: row['NO HP'] || '',
          prodi: row.PRODI || '',
          fakultas: row.FAKULTAS || '',
          jabatanFungsional: mapJabatan(row.FUNGSI || row['JENIS JAB'] || ''),
          golongan: row.GOL || '',
          sertifikatMengajar: false,
          sertifikatKompetensi: false
        }))

        await fetch('/api/dosen/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: mappedBatch })
        })

        processed += batch.length
        setProgress(Math.round((processed / total) * 100))
      }

      alert(`Berhasil mengimport ${total} data dosen`)
      router.push('/dosen')
    } catch (error) {
      console.error('Error importing:', error)
      alert('Gagal mengimport data')
    } finally {
      setImporting(false)
    }
  }

  const mapJabatan = (jabatan: string): string => {
    const mapping: { [key: string]: string } = {
      'Asisten Ahli': 'AsistenAhli',
      'Lektor': 'Lektor',
      'Lektor Kepala': 'LektorKepala',
      'Guru Besar': 'GuruBesar'
    }
    return mapping[jabatan] || 'AsistenAhli'
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dosen" className="text-gray-600 hover:text-gray-800">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">Import Data Dosen</h1>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">
            Upload file Excel dengan format: NIP, NAMA, EMAIL, NO HP, PRODI, FAKULTAS, FUNGSI/JENIS JAB, GOL
          </p>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            disabled={importing}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
          >
            Pilih File Excel
          </label>
          {file && <p className="mt-2 text-sm text-gray-600">{file.name}</p>}
        </div>
      </div>

      {loading && (
        <div className="text-center py-4">Membaca file...</div>
      )}

      {preview.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Preview Data (10 baris pertama)</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">NIP</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Jabatan</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Prodi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {preview.map((row, index) => (
                  <tr key={index}>
                    <td className="px-4 py-2 text-sm">{row.nip}</td>
                    <td className="px-4 py-2 text-sm">{row.nama}</td>
                    <td className="px-4 py-2 text-sm">{row.jabatanFungsional}</td>
                    <td className="px-4 py-2 text-sm">{row.prodi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {importing && (
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-center mt-2 text-sm text-gray-600">{progress}%</p>
            </div>
          )}

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleImport}
              disabled={importing}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50 flex items-center"
            >
              <Check className="w-4 h-4 mr-2" />
              {importing ? 'Mengimport...' : 'Import Data'}
            </button>
            <button
              onClick={() => { setFile(null); setPreview([]); }}
              disabled={importing}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition disabled:opacity-50 flex items-center"
            >
              <X className="w-4 h-4 mr-2" />
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
