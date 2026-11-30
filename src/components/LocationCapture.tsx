import { useEffect, useState } from 'react'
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

function permissionDeniedMessage() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  if (isIOS) {
    return 'Location blocked. In Safari: aA → Website Settings → Location → Allow, then tap again.'
  }
  return 'Location blocked. Open site settings → Location → Allow, then tap again.'
}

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

  useEffect(() => {
    if (latitude != null && longitude != null) {
      setStatus('success')
      setError('')
    }
  }, [latitude, longitude])

  const applyPosition = (position: GeolocationPosition) => {
    const lat = position.coords.latitude
    const lng = position.coords.longitude
    onCapture({
      latitude: lat,
      longitude: lng,
      location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
    })
    setStatus('success')
    setError('')
  }

  const requestPosition = () => {
    navigator.geolocation.getCurrentPosition(
      applyPosition,
      (err) => {
        setStatus('error')
        if (err.code === err.PERMISSION_DENIED) {
          setError(permissionDeniedMessage())
        } else if (err.code === err.TIMEOUT) {
          setError('Location timed out. Move outdoors or try again.')
        } else {
          setError('Could not get location. Check GPS and try again.')
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 20000,
      }
    )
  }

  const handleGetLocation = async () => {
    if (disabled || status === 'loading') return

    if (!window.isSecureContext) {
      setStatus('error')
      setError('Location needs a secure (HTTPS) connection.')
      return
    }

    if (!navigator.geolocation) {
      setStatus('error')
      setError('Geolocation is not supported on this device.')
      return
    }

    setStatus('loading')
    setError('')

    // Ask permission explicitly when the Permissions API is available.
    // On many mobile browsers this surfaces the system prompt more reliably.
    try {
      if (navigator.permissions?.query) {
        const permission = await navigator.permissions.query({
          name: 'geolocation' as PermissionName,
        })
        if (permission.state === 'denied') {
          setStatus('error')
          setError(permissionDeniedMessage())
          return
        }
      }
    } catch {
      // Safari may throw on permissions.query — still try getCurrentPosition.
    }

    requestPosition()
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant={status === 'success' ? 'secondary' : 'outline'}
        className="w-full"
        onClick={() => void handleGetLocation()}
        disabled={disabled || status === 'loading'}
      >
        {status === 'loading' ? <Spinner /> : status === 'success' ? <Check /> : <MapPin />}
        {status === 'loading'
          ? 'Getting location'
          : status === 'success'
            ? 'Location captured'
            : status === 'error'
              ? 'Try location again'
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
