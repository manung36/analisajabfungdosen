'use client'

import { useEffect, useState } from 'react'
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
import { Users, GraduationCap, Award, BookOpen } from 'lucide-react'

interface DashboardStats {
  totalDosen: number
  asistenAhli: number
  lektor: number
  lektorKepala: number
  guruBesar: number
  sertifikatMengajar: number
  sertifikatKompetensi: number
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalDosen: 0,
    asistenAhli: 0,
    lektor: 0,
    lektorKepala: 0,
    guruBesar: 0,
    sertifikatMengajar: 0,
    sertifikatKompetensi: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const jabatanData = [
    { name: 'Asisten Ahli', value: stats.asistenAhli },
    { name: 'Lektor', value: stats.lektor },
    { name: 'Lektor Kepala', value: stats.lektorKepala },
    { name: 'Guru Besar', value: stats.guruBesar },
  ]

  const sertifikatData = [
    { name: 'Sertifikat Mengajar', value: stats.sertifikatMengajar },
    { name: 'Sertifikat Kompetensi', value: stats.sertifikatKompetensi },
  ]

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Dosen</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalDosen}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <GraduationCap className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Sertifikat Mengajar</p>
              <p className="text-2xl font-bold text-gray-800">{stats.sertifikatMengajar}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <Award className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Sertifikat Kompetensi</p>
              <p className="text-2xl font-bold text-gray-800">{stats.sertifikatKompetensi}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-full">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Guru Besar</p>
              <p className="text-2xl font-bold text-gray-800">{stats.guruBesar}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jabatan Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Distribusi Jabatan Fungsional
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jabatanData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#8884d8" name="Jumlah" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sertifikat Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Status Sertifikasi
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={sertifikatData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {sertifikatData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
