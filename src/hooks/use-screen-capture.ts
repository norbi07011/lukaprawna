import { useState, useRef, useCallback } from "react"

export interface ScreenCaptureOptions {
  video?: boolean
  audio?: boolean
  intervalMs?: number
}

export function useScreenCapture() {
  const [isCapturing, setIsCapturing] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<number | null>(null)

  const startCapture = useCallback(async (
    onCapture: (imageDataUrl: string) => void,
    options: ScreenCaptureOptions = {}
  ): Promise<boolean> => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setIsSupported(false)
      return false
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
        } as MediaTrackConstraints,
        audio: options.audio ?? false
      })

      mediaStreamRef.current = stream
      setIsCapturing(true)

      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopCapture()
      })

      const video = document.createElement('video')
      video.srcObject = stream
      video.autoplay = true
      video.muted = true

      await new Promise((resolve) => {
        video.onloadedmetadata = resolve
      })

      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      const captureFrame = () => {
        if (!mediaStreamRef.current || !ctx) return

        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.drawImage(video, 0, 0)
        
        const imageDataUrl = canvas.toDataURL('image/png')
        onCapture(imageDataUrl)
      }

      const intervalMs = options.intervalMs ?? 2000
      intervalRef.current = window.setInterval(captureFrame, intervalMs)

      captureFrame()

      return true
    } catch (error) {
      setIsCapturing(false)
      return false
    }
  }, [])

  const stopCapture = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop())
      mediaStreamRef.current = null
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    setIsCapturing(false)
  }, [])

  const captureOnce = useCallback(async (): Promise<string | null> => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setIsSupported(false)
      return null
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
        } as MediaTrackConstraints,
        audio: false
      })

      const video = document.createElement('video')
      video.srcObject = stream
      video.autoplay = true
      video.muted = true

      await new Promise((resolve) => {
        video.onloadedmetadata = resolve
      })

      await new Promise(resolve => setTimeout(resolve, 100))

      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        stream.getTracks().forEach(track => track.stop())
        return null
      }

      ctx.drawImage(video, 0, 0)
      const imageDataUrl = canvas.toDataURL('image/png')

      stream.getTracks().forEach(track => track.stop())

      return imageDataUrl
    } catch (error) {
      return null
    }
  }, [])

  return {
    isCapturing,
    isSupported,
    startCapture,
    stopCapture,
    captureOnce
  }
}
