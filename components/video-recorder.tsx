"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, CameraOff, Circle, Download, RotateCcw, Square } from "lucide-react"

type Phase = "off" | "ready" | "recording" | "done"

/** Beste formaat dat deze browser kan opnemen (Safari: mp4, Chrome/Firefox: webm). */
function pickMime() {
  const options = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]
  return options.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? ""
}

/**
 * Jezelf filmen terwijl de teleprompter loopt. De opname blijft in de browser;
 * je downloadt hem en zet hem daarna zelf op YouTube (of Vimeo/Loom).
 */
export function VideoRecorder({ onStart, onStop }: { onStart: () => void; onStop: () => void }) {
  const [phase, setPhase] = useState<Phase>("off")
  const [error, setError] = useState<string | null>(null)
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(0)
  const previewRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const mimeRef = useRef("")

  const supported = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  useEffect(() => () => stopCamera(), [])
  useEffect(() => () => {
    if (recordingUrl) URL.revokeObjectURL(recordingUrl)
  }, [recordingUrl])

  useEffect(() => {
    if (phase !== "recording") return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [phase])

  async function cameraOn() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      })
      streamRef.current = stream
      setPhase("ready")
      requestAnimationFrame(() => {
        if (previewRef.current) previewRef.current.srcObject = stream
      })
    } catch {
      setError("We couldn't open your camera. Check that you allowed camera and microphone access.")
    }
  }

  function start() {
    const stream = streamRef.current
    if (!stream) return
    mimeRef.current = pickMime()
    const rec = new MediaRecorder(stream, mimeRef.current ? { mimeType: mimeRef.current } : undefined)
    chunksRef.current = []
    rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data)
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeRef.current || "video/webm" })
      setRecordingUrl(URL.createObjectURL(blob))
      setPhase("done")
      stopCamera()
    }
    recorderRef.current = rec
    rec.start(1000)
    setSeconds(0)
    setPhase("recording")
    onStart()
  }

  function stop() {
    recorderRef.current?.stop()
    onStop()
  }

  function again() {
    setRecordingUrl(null)
    void cameraOn()
  }

  const ext = mimeRef.current.includes("mp4") ? "mp4" : "webm"
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

  if (!supported) return null

  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Record your video pitch</p>
          <p className="text-xs text-muted">Film yourself while the teleprompter runs. The recording stays on your device.</p>
        </div>
        {phase === "off" && (
          <button onClick={cameraOn} className="btn-secondary">
            <Camera className="h-4 w-4" /> Turn on camera
          </button>
        )}
        {phase === "ready" && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                stopCamera()
                setPhase("off")
              }}
              className="btn-secondary px-3"
              aria-label="Turn off camera"
            >
              <CameraOff className="h-4 w-4" />
            </button>
            <button onClick={start} className="btn-primary">
              <Circle className="h-3.5 w-3.5 fill-current" /> Start recording
            </button>
          </div>
        )}
        {phase === "recording" && (
          <button onClick={stop} className="btn-primary bg-danger">
            <Square className="h-3.5 w-3.5 fill-current" /> Stop · {fmt(seconds)}
          </button>
        )}
        {phase === "done" && recordingUrl && (
          <div className="flex gap-2">
            <button onClick={again} className="btn-secondary">
              <RotateCcw className="h-4 w-4" /> Record again
            </button>
            <a href={recordingUrl} download={`pitch-video.${ext}`} className="btn-primary">
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-danger">{error}</p>}

      {(phase === "ready" || phase === "recording") && (
        <video
          ref={previewRef}
          autoPlay
          muted
          playsInline
          className="mt-4 aspect-video w-full max-w-sm -scale-x-100 rounded-lg bg-black object-cover"
        />
      )}
      {phase === "done" && recordingUrl && (
        <>
          <video src={recordingUrl} controls playsInline className="mt-4 aspect-video w-full max-w-sm rounded-lg bg-black" />
          <p className="mt-3 text-sm text-muted">
            Happy with it? Download it, upload it to YouTube as <span className="font-medium text-fg">Unlisted</span> and paste
            the link below — then the coach and accelerators can watch it.
          </p>
        </>
      )}
    </div>
  )
}
