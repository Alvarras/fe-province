import { useLoaderData, useSearchParams } from 'react-router-dom'
import { useState, useEffect, useMemo, useRef } from 'react'
import type { RegionData } from '../App'

export default function FilterPage() {
  const data = useLoaderData() as RegionData
  const [searchParams, setSearchParams] = useSearchParams()

  const [selectedProvince, setSelectedProvince] = useState<number | null>(null)
  const [selectedRegency, setSelectedRegency] = useState<number | null>(null)
  const [selectedDistrict, setSelectedDistrict] = useState<number | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    const provinceId = searchParams.get('province')
    const regencyId = searchParams.get('regency')
    const districtId = searchParams.get('district')

    if (provinceId) {
      setSelectedProvince(Number(provinceId))
    }
    if (regencyId) {
      setSelectedRegency(Number(regencyId))
    }
    if (districtId) {
      setSelectedDistrict(Number(districtId))
    }
  }, [])

  const filteredRegencies = useMemo(() => {
    if (!selectedProvince) return []
    return data.regencies.filter(r => r.province_id === selectedProvince)
  }, [selectedProvince, data.regencies])

  const filteredDistricts = useMemo(() => {
    if (!selectedRegency) return []
    return data.districts.filter(d => d.regency_id === selectedRegency)
  }, [selectedRegency, data.districts])

  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedProvince) {
      params.set('province', selectedProvince.toString())
    }
    if (selectedRegency) {
      params.set('regency', selectedRegency.toString())
    }
    if (selectedDistrict) {
      params.set('district', selectedDistrict.toString())
    }
    setSearchParams(params, { replace: true })
  }, [selectedProvince, selectedRegency, selectedDistrict, setSearchParams])

  const handleProvinceChange = (value: number | null) => {
    setSelectedProvince(value)
    setSelectedRegency(null)
    setSelectedDistrict(null)
  }

  const handleRegencyChange = (value: number | null) => {
    setSelectedRegency(value)
    setSelectedDistrict(null)
  }

  const handleDistrictChange = (value: number | null) => {
    setSelectedDistrict(value)
  }

  const handleReset = () => {
    setSelectedProvince(null)
    setSelectedRegency(null)
    setSelectedDistrict(null)
  }

  const selectedNames = useMemo(() => {
    const province = selectedProvince
      ? data.provinces.find(p => p.id === selectedProvince)?.name ?? null
      : null
    const regency = selectedRegency
      ? data.regencies.find(r => r.id === selectedRegency)?.name ?? null
      : null
    const district = selectedDistrict
      ? data.districts.find(d => d.id === selectedDistrict)?.name ?? null
      : null

    return { province, regency, district }
  }, [selectedProvince, selectedRegency, selectedDistrict, data.provinces, data.regencies, data.districts])

  const breadcrumbItems = useMemo(() => {
    const items = ['Indonesia']
    if (selectedNames.province) items.push(selectedNames.province)
    if (selectedNames.regency) items.push(selectedNames.regency)
    if (selectedNames.district) items.push(selectedNames.district)
    return items
  }, [selectedNames])

  const sidebarProps = {
    provinces: data.provinces,
    filteredRegencies,
    filteredDistricts,
    selectedProvince,
    selectedRegency,
    selectedDistrict,
    onProvinceChange: handleProvinceChange,
    onRegencyChange: handleRegencyChange,
    onDistrictChange: handleDistrictChange,
    onReset: handleReset,
  }

  return (
    <div className="flex min-h-screen bg-white overflow-hidden text-[clamp(1rem,0.95rem+0.3vw,1.25rem)]">
      <aside className="hidden lg:flex lg:flex-col w-full lg:w-[30%] xl:w-[24%] max-w-sm min-w-72 bg-white border-r border-gray-200 shrink-0">
        <SidebarContent {...sidebarProps} />
      </aside>

      <div className="lg:hidden">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="fixed top-4 left-4 z-50 p-2.5 bg-white rounded-lg shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {isSidebarOpen && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setIsSidebarOpen(false)}
            />
            <aside className="fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white z-50 shadow-xl overflow-y-auto">
              <div className="flex justify-end p-4">
                <button onClick={() => setIsSidebarOpen(false)} className="p-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <SidebarContent
                {...sidebarProps}
              />
            </aside>
          </>
        )}
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="breadcrumb bg-white border-b border-gray-200 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <div className="flex items-center flex-wrap gap-2 sm:gap-2.5 text-sm sm:text-base">
            {breadcrumbItems.map((item, index) => (
              <div key={index} className="flex items-center gap-2 sm:gap-2.5">
                <span className={index === breadcrumbItems.length - 1 ? 'text-blue-600 font-semibold' : 'text-gray-600'}>
                  {item}
                </span>
                {index < breadcrumbItems.length - 1 && (
                  <span className="text-gray-400 text-base sm:text-lg">›</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-center">
          <div className="w-full max-w-[min(92vw,64rem)]">
            {selectedNames.province && (
              <div className="flex flex-col items-center space-y-6 sm:space-y-8">
                <div className="w-full text-center px-2 sm:px-4">
                  <div className="text-[clamp(0.72rem,0.68rem+0.18vw,0.85rem)] uppercase tracking-widest text-sky-400 mb-2 font-semibold">
                    Provinsi
                  </div>
                  <h2 className="text-[clamp(1.9rem,1.3rem+2.4vw,4.2rem)] font-bold text-gray-900 leading-tight wrap-break-word">
                    {selectedNames.province}
                  </h2>
                </div>

                {selectedNames.regency && (
                  <>
                    <div className="text-gray-300">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </div>

                    <div className="w-full text-center px-2 sm:px-4">
                      <div className="text-[clamp(0.72rem,0.68rem+0.18vw,0.85rem)] uppercase tracking-widest text-sky-400 mb-2 font-semibold">
                        Kota / Kabupaten
                      </div>
                      <h2 className="text-[clamp(1.9rem,1.3rem+2.4vw,4.2rem)] font-bold text-gray-900 leading-tight wrap-break-word">
                        {selectedNames.regency}
                      </h2>
                    </div>
                  </>
                )}

                {selectedNames.district && (
                  <>
                    <div className="text-gray-300">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </div>

                    <div className="w-full text-center px-2 sm:px-4">
                      <div className="text-[clamp(0.72rem,0.68rem+0.18vw,0.85rem)] uppercase tracking-widest text-sky-400 mb-2 font-semibold">
                        Kecamatan
                      </div>
                      <h2 className="text-[clamp(1.9rem,1.3rem+2.4vw,4.2rem)] font-bold text-gray-900 leading-tight wrap-break-word">
                        {selectedNames.district}
                      </h2>
                    </div>
                  </>
                )}
              </div>
            )}

            {!selectedNames.province && (
              <div className="text-center text-gray-400">
                <svg className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-base sm:text-lg">Pilih provinsi untuk memulai</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

interface SidebarContentProps {
  provinces: { id: number; name: string }[]
  filteredRegencies: { id: number; name: string }[]
  filteredDistricts: { id: number; name: string }[]
  selectedProvince: number | null
  selectedRegency: number | null
  selectedDistrict: number | null
  onProvinceChange: (value: number | null) => void
  onRegencyChange: (value: number | null) => void
  onDistrictChange: (value: number | null) => void
  onReset: () => void
}

interface RoundedDropdownProps {
  id: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder: string
  options: { id: number; name: string }[]
  icon: React.ReactNode
  disabled?: boolean
}

function RoundedDropdown({
  id,
  value,
  onChange,
  placeholder,
  options,
  icon,
  disabled = false,
}: RoundedDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const selectedLabel = useMemo(() => {
    if (!value) return placeholder
    return options.find(option => option.id === value)?.name ?? placeholder
  }, [value, options, placeholder])

  useEffect(() => {
    if (disabled) {
      setIsOpen(false)
    }
  }, [disabled])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => !disabled && setIsOpen(prev => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setIsOpen(false)
        }}
        disabled={disabled}
        className="flex h-11 w-full items-center rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-left text-sm sm:text-base shadow-sm transition-colors outline-none focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          {icon}
        </span>
        <span className={value ? 'text-gray-900' : 'text-gray-500'}>{selectedLabel}</span>
        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <ul className="max-h-64 overflow-y-auto py-1" role="listbox" aria-labelledby={id}>
            <li>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-gray-600 hover:bg-slate-50"
                onClick={() => {
                  onChange(null)
                  setIsOpen(false)
                }}
              >
                {placeholder}
              </button>
            </li>
            {options.map(option => (
              <li key={option.id}>
                <button
                  type="button"
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${value === option.id ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}
                  onClick={() => {
                    onChange(option.id)
                    setIsOpen(false)
                  }}
                >
                  {option.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function SidebarContent({
  provinces,
  filteredRegencies,
  filteredDistricts,
  selectedProvince,
  selectedRegency,
  selectedDistrict,
  onProvinceChange,
  onRegencyChange,
  onDistrictChange,
  onReset,
}: SidebarContentProps) {
  return (
    <>
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <svg className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">Frontend Assessment</h1>
        </div>
      </div>

      <div className="flex-1 px-5 py-6 sm:px-6 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-5">
            Filter Wilayah
          </h2>

          <div className="space-y-4 sm:space-y-5">
            <div>
              <label htmlFor="province" className="block text-xs font-semibold text-gray-600 mb-2">
                PROVINSI
              </label>
              <RoundedDropdown
                id="province"
                value={selectedProvince}
                onChange={onProvinceChange}
                placeholder="Pilih Provinsi"
                options={provinces}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                }
              />
            </div>

            <div>
              <label htmlFor="regency" className="block text-xs font-semibold text-gray-600 mb-2">
                KOTA/KABUPATEN
              </label>
              <RoundedDropdown
                id="regency"
                value={selectedRegency}
                onChange={onRegencyChange}
                placeholder="Pilih Kota/Kabupaten"
                options={filteredRegencies}
                disabled={!selectedProvince}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                }
              />
            </div>

            <div>
              <label htmlFor="district" className="block text-xs font-semibold text-gray-600 mb-2">
                KECAMATAN
              </label>
              <RoundedDropdown
                id="district"
                value={selectedDistrict}
                onChange={onDistrictChange}
                placeholder="Pilih Kecamatan"
                options={filteredDistricts}
                disabled={!selectedRegency}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              />
            </div>
          </div>
        </div>

        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-blue-600 text-blue-600 text-sm font-semibold rounded-lg hover:bg-blue-50 active:bg-blue-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          RESET
        </button>
      </div>
    </>
  )
}
