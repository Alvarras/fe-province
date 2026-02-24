import { createBrowserRouter } from 'react-router-dom'
import FilterPage from './routes/FilterPage'

export interface RegionData {
  provinces: Province[]
  regencies: Regency[]
  districts: District[]
}

export interface Province {
  id: number
  name: string
}

export interface Regency {
  id: number
  name: string
  province_id: number
}

export interface District {
  id: number
  name: string
  regency_id: number
}

function HydrateFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-white">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  )
}

async function regionLoader(): Promise<RegionData> {
  const response = await fetch('/data/indonesia_regions.json')
  if (!response.ok) {
    throw new Error('Failed to load region data')
  }
  return response.json()
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <FilterPage />,
    loader: regionLoader,
    HydrateFallback,
  },
])

export default router
