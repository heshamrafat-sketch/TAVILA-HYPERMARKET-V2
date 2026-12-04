 
import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, RotateCcw, Check, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Language, translate } from './translations';
import { uploadDocumentToSupabaseStorage } from './lib/supabase';

type MobileCameraUploaderProps = {
  language: Language;
  label: string;
  folder?: string;
  value: string;
  required?: boolean;
  accept?: string;
  onChange: (uploadedUrlOrDataUrl: string) => void;
};

export default function MobileCameraUploader({
  language,
  label,
  folder = 'identity-docs',
  value,
  required = false,
  accept = 'image/*',
  onChange
}: MobileCameraUploaderProps) {
  const isArabic = language === 'ar';
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [capturedPreview, setCapturedPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCaptureRef = useRef<HTMLInputElement | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const startLiveCamera = async () => {
    setCameraError('');
    setCapturedPreview('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(translate(language, 'cameraNotSupported'));
      nativeCaptureRef.current?.click();
      return;
    }

    setCameraModalOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch (err: unknown) {
      stopCameraStream();
      const errorName = err instanceof Error ? err.name : '';
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
        setCameraError(translate(language, 'cameraPermissionDenied'));
      } else {
        setCameraError(translate(language, 'cameraNotSupported'));
      }
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedPreview(dataUrl);
    stopCameraStream();
  };

  const handleConfirmCaptured = async () => {
    if (!capturedPreview) return;
    setIsUploading(true);
    try {
      const storedUrl = await uploadDocumentToSupabaseStorage(capturedPreview, folder);
      onChange(storedUrl);
      setCameraModalOpen(false);
      setCapturedPreview('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleTraditionalFileChange = async (file: File | undefined) => {
    if (!file) return;
    setCameraError('');
    setIsUploading(true);
    try {
      const storedUrl = await uploadDocumentToSupabaseStorage(file, folder);
      onChange(storedUrl);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="tavila-upload-box" style={{ textAlign: 'start' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          flexWrap: 'wrap'
        }}
      >
        <span style={{ fontWeight: 800, color: '#14532d', fontSize: 11 }}>
          <Upload size={12} style={{ verticalAlign: 'middle' }} /> {label}
          {required ? ' *' : ''}
        </span>

        <button
          type="button"
          className="tavila-role-chip active"
          onClick={startLiveCamera}
          title={translate(language, 'mobileCameraLens')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            background: '#14532d',
            color: '#fff'
          }}
        >
          <Camera size={13} />
          <span>{translate(language, 'mobileCameraLens')}</span>
        </button>
      </div>

      {/* زر رفع الملفات التقليدي محفوظ بالكامل */}
      <input
        type="file"
        accept={accept}
        required={required && !value}
        onChange={(e) => handleTraditionalFileChange(e.target.files?.[0])}
        style={{ fontSize: 11, marginTop: 2 }}
      />

      {/* مدخل كاميرا الهاتف البديل للأجهزة التي تمنع WebRTC داخل إطار مضمّن */}
      <input
        ref={nativeCaptureRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => handleTraditionalFileChange(e.target.files?.[0])}
      />

      {isUploading && (
        <span style={{ fontSize: 10.5, color: '#ea580c', fontWeight: 700 }}>
          {translate(language, 'cameraUploading')}
        </span>
      )}

      {cameraError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            color: '#b91c1c',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            padding: '4px 7px',
            borderRadius: 7,
            fontSize: 10.5,
            fontWeight: 700
          }}
        >
          <AlertCircle size={13} />
          <span>{cameraError}</span>
        </div>
      )}

      {value && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: 8,
            padding: '4px 7px',
            marginTop: 2
          }}
        >
          <span style={{ fontSize: 10.5, color: '#14532d', fontWeight: 800 }}>
            <CheckCircle2 size={12} style={{ verticalAlign: 'middle' }} />{' '}
            {translate(language, 'fileUploadedReady')}
          </span>
          {value.startsWith('data:image/') || value.startsWith('http') ? (
            <img
              src={value}
              alt={label}
              style={{ width: 42, height: 32, objectFit: 'cover', borderRadius: 5, border: '1px solid #bbf7d0' }}
            />
          ) : null}
        </div>
      )}

      {cameraModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10080,
            background: 'rgba(0,0,0,0.75)',
            display: 'grid',
            placeItems: 'center',
            padding: 12
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: '#fff',
              borderRadius: 16,
              padding: 12,
              textAlign: 'center',
              display: 'grid',
              gap: 8
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                {capturedPreview
                  ? translate(language, 'cameraPreviewTitle')
                  : translate(language, 'mobileCameraLens')}
              </strong>
              <button
                type="button"
                className="tavila-role-chip"
                onClick={() => {
                  stopCameraStream();
                  setCapturedPreview('');
                  setCameraModalOpen(false);
                }}
              >
                <X size={14} />
              </button>
            </div>

            {cameraError ? (
              <p style={{ color: '#b91c1c', fontSize: 11.5, fontWeight: 700 }}>{cameraError}</p>
            ) : !capturedPreview ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    maxHeight: 260,
                    background: '#111',
                    borderRadius: 10,
                    objectFit: 'cover'
                  }}
                />
                <button
                  type="button"
                  className="tavila-primary"
                  onClick={handleCaptureFrame}
                >
                  <Camera size={15} />
                  <span>{translate(language, 'captureDocumentPhoto')}</span>
                </button>
              </>
            ) : (
              <>
                <img
                  src={capturedPreview}
                  alt="Captured preview"
                  style={{
                    width: '100%',
                    maxHeight: 260,
                    objectFit: 'contain',
                    borderRadius: 10,
                    border: '1px solid #fed7aa',
                    background: '#fafafa'
                  }}
                />
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={startLiveCamera}
                    disabled={isUploading}
                  >
                    <RotateCcw size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {translate(language, 'retakePhoto')}
                  </button>
                  <button
                    type="button"
                    className="tavila-primary"
                    onClick={handleConfirmCaptured}
                    disabled={isUploading}
                  >
                    <Check size={14} />
                    <span>
                      {isUploading
                        ? translate(language, 'cameraUploading')
                        : translate(language, 'confirmAndUploadPhoto')}
                    </span>
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              className="tavila-role-chip"
              onClick={() => nativeCaptureRef.current?.click()}
            >
              {isArabic ? 'فتح كاميرا النظام مباشرة' : 'Open Native Device Camera'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
      }
