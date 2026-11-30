import { useState } from 'react'
import { Check, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

interface LocationCaptureProps {
  latitude: number | null
  longitude: number | null
  location: string
  disabled?: boolean
  onCapture: (coords: { latitude: number; longitude: number; location: string }) => void
}

type Status = 'idle' | 'loading' | 'success' | 'error'

export function LocationCapture({
  latitude,
  longitude,
  location,
  disabled,
  onCapture,
}: LocationCaptureProps) {
  const [status, setStatus] = useState<Status>(
    latitude != null && longitude != null ? 'success' : 'idle'
  )
  const [error, setError] = useState('')

  const handleGetLocation = () => {
    if (disabled || status === 'loading') return
    if (!navigator.geolocation) {
      setStatus('error')
      setError('Geolocation is not supported on this device')
      return
    }

    setStatus('loading')
    setError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        onCapture({
          latitude: lat,
          longitude: lng,
          location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        })
        setStatus('success')
      },
      (err) => {
        setStatus('error')
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location permission denied')
        } else if (err.code === err.TIMEOUT) {
          setError('Location request timed out. Try again')
        } else {
          setError('Could not get location')
        }
      },
      {
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: 10000,
      }
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant={status === 'success' ? 'secondary' : 'outline'}
        className="w-full"
        onClick={handleGetLocation}
        disabled={disabled || status === 'loading'}
      >
        {status === 'loading' ? <Spinner /> : status === 'success' ? <Check /> : <MapPin />}
        {status === 'loading'
          ? 'Getting location'
          : status === 'success'
            ? 'Location captured'
            : 'Get current location'}
      </Button>
      {status === 'success' && location ? (
        <p className="tabular text-xs text-muted-foreground">{location}</p>
      ) : null}
      {status === 'error' && error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
