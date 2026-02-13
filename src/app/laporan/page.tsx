'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer 
} from 'recharts'
import { Download, FileText } from 'lucide-react'
import * as XLSX from 'xlsx'

interface ReportData {
  jabatanStats: {
    name: string
    count: number
  }[]
  sertifikatStats: {
    name: string
    count: number
  }[]
  totalDosen: number
  totalSertifikatMengajar: number
  totalSertifikatKompetensi: number
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export default function LaporanPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      const response = await fetch('/api/laporan')
      const data = await response.json()
      setReportData(data)
    } catch (error) {
      console.error('Error fetching report:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportExcel = () => {
    if (!reportData) return

    const wb = XLSX.utils.book_new()

    // Sheet 1: Rekap Jabatan
    const jabatanSheet = XLSX.utils.json_to_sheet(
      reportData.jabatanStats.map(item => ({
        'Jabatan Fungsional': item.name,
        'Jumlah': item.count
      }))
    )
    XLSX.utils.book_append_sheet(wb, jabatanSheet, 'Rekap Jabatan')

    // Sheet 2: Rekap Sertifikat
    const sertifikatSheet = XLSX.utils.json_to_sheet(
      reportData.sertifikatStats.map(item => ({
        'Jenis Sertifikat': item.name,
        'Jumlah': item.count
      }))
    )
    XLSX.utils.book_append_sheet(wb, sertifikatSheet, 'Rekap Sertifikat')

    // Sheet 3: Ringkasan
    const ringkasanSheet = XLSX.utils.json_to_sheet([
      { 'Keterangan': 'Total Dosen', 'Jumlah': reportData.totalDosen },
      { 'Keterangan': 'Sertifikat Mengajar', 'Jumlah': reportData.totalSertifikatMengajar },
      { 'Keterangan': 'Sertifikat Kompetensi', 'Jumlah': reportData.totalSertifikatKompetensi }
    ])
    XLSX.utils.book_append_sheet(wb, ringkasanSheet, 'Ringkasan')

    XLSX.writeFile(wb, 'Laporan_Jabatan_Fungsional.xlsx')
  }

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading...</div>
  }

  if (!reportData) {
    return <div>Data tidak tersedia</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Laporan</h1>
        <button
          onClick={handleExportExcel}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
        >
          <Download className="w-4 h-4 mr-2" />
          Export Excel
        </button>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Dosen</p>
              <p className="text-2xl font-bold text-gray-800">{reportData.totalDosen}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Sertifikat Mengajar</p>
              <p className="text-2xl font-bold text-gray-800">{reportData.totalSertifikatMengajar}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <FileText className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Sertifikat Kompetensi</p>
              <p className="text-2xl font-bold text-gray-800">{reportData.totalSertifikatKompetensi}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Rekap Jabatan Fungsional
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportData.jabatanStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" name="Jumlah" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Rekap Status Sertifikasi
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={reportData.sertifikatStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {reportData.sertifikatStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detail Tabel */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Detail Rekap Jabatan</h2>
        </div>
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jabatan Fungsional</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Persentase</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {reportData.jabatanStats.map((item) => (
              <tr key={item.name}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{item.count}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                  {((item.count / reportData.totalDosen) * 100).toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
