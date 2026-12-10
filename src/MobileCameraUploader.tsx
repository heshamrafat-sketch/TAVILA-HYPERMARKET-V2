import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  RotateCcw,
  Check,
  X,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { Language, translate } from './translations';
import { uploadDocumentToSupabaseStorage } from './lib/supabase';
import {
  isPrivateDocumentValue,
  signDocumentUrl,
  uploadIdentityDocument,
  type DocumentKind
} from './services/privateDocuments';

type MobileCameraUploaderProps = {
  language: Language;
  label: string;
  folder?: string;
  value: string;
  required?: boolean;
  accept?: string;
  // عند تعذر الرفع (Supabase غير مضبوط) يُعاد الرابط المحلي data URL بدل إظهار خطأ.
  allowLocalFallback?: boolean;
  bucket?: string;
  // مستندات الهوية والتراخيص: bucket خاص + مسار مخزّن بدل رابط عام.
  privateDoc?: boolean;
  kind?: DocumentKind;
  onChange: (uploadedUrlOrDataUrl: string) => void;
};

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read-failed'));
    reader.readAsDataURL(file);
  });

export default function MobileCameraUploader({
  language,
  label,
  folder = 'identity-docs',
  value,
  required = false,
  accept = 'image/*',
  allowLocalFallback = false,
  bucket,
  privateDoc = false,
  kind = 'other',
  onChange
}: MobileCameraUploaderProps) {
  const isArabic = language === 'ar';
  const [localOnlyNotice, setLocalOnlyNotice] = useState(false);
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
    if (isUploading) return;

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

      if (
        errorName === 'NotAllowedError' ||
        errorName === 'PermissionDeniedError'
      ) {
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
    if (!ctx) {
      setCameraError(
        isArabic
          ? 'تعذر تجهيز الصورة. حاول التقاطها مرة أخرى.'
          : 'Could not prepare the image. Please try capturing it again.'
      );
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    setCapturedPreview(dataUrl);
    setCameraError('');
    stopCameraStream();
  };

  const storeUpload = async (source: File | string): Promise<string> => {
    if (privateDoc) {
      // بيرجع 'identity-docs:<path>' مش رابط عام؛ الرابط بيتطلب وقت العرض.
      return uploadIdentityDocument(source, kind);
    }
    return uploadDocumentToSupabaseStorage(source, folder, bucket);
  };

  const openPrivateDocument = async () => {
    const url = await signDocumentUrl(value, 60);
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleConfirmCaptured = async () => {
    if (!capturedPreview || isUploading) return;

    setCameraError('');
    setIsUploading(true);

    try {
      const storedUrl = await storeUpload(capturedPreview);

      onChange(storedUrl);
      setLocalOnlyNotice(false);
      setCameraModalOpen(false);
      setCapturedPreview('');
    } catch {
      if (!privateDoc && allowLocalFallback && capturedPreview.startsWith('data:image/')) {
        onChange(capturedPreview);
        setLocalOnlyNotice(true);
        setCameraModalOpen(false);
        setCapturedPreview('');
        return;
      }
      setCameraError(
        isArabic
          ? 'تعذر رفع الصورة. لم يتم إعداد التخزين الآمن للمستندات بعد.'
          : 'Image upload failed. Secure document storage has not been configured yet.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleTraditionalFileChange = async (file: File | undefined) => {
    if (!file || isUploading) return;

    setCameraError('');
    setIsUploading(true);

    try {
      const storedUrl = await storeUpload(file);
      onChange(storedUrl);
      setLocalOnlyNotice(false);
    } catch {
      if (!privateDoc && allowLocalFallback) {
        try {
          const dataUrl = await readFileAsDataUrl(file);
          if (dataUrl.startsWith('data:image/')) {
            onChange(dataUrl);
            setLocalOnlyNotice(true);
            return;
          }
        } catch {
          // تجاهل الفشل ونكمل إلى رسالة الخطأ المعتادة
        }
      }
      setCameraError(
        isArabic
          ? 'تعذر رفع الملف. لم يتم إعداد التخزين الآمن للمستندات بعد.'
          : 'File upload failed. Secure document storage has not been configured yet.'
      );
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
          disabled={isUploading}
          title={translate(language, 'mobileCameraLens')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            background: '#14532d',
            color: '#fff',
            opacity: isUploading ? 0.6 : 1
          }}
        >
          <Camera size={13} />
          <span>{translate(language, 'mobileCameraLens')}</span>
        </button>
      </div>

      {/* Traditional file upload input */}
      <input
        type="file"
        accept={accept}
        required={required && !value}
        disabled={isUploading}
        onChange={(e) => {
          void handleTraditionalFileChange(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
        style={{ fontSize: 11, marginTop: 2 }}
      />

      {/* Native camera fallback for devices that do not support WebRTC */}
      <input
        ref={nativeCaptureRef}
        type="file"
        accept="image/*"
        capture="environment"
        disabled={isUploading}
        style={{ display: 'none' }}
        onChange={(e) => {
          void handleTraditionalFileChange(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
      />

      {isUploading && (
        <span style={{ fontSize: 10.5, color: '#ea580c', fontWeight: 700 }}>
          {translate(language, 'cameraUploading')}
        </span>
      )}

      {localOnlyNotice && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            color: '#ea580c',
            background: '#fff0e5',
            border: '1px solid #f97316',
            padding: '4px 7px',
            borderRadius: 7,
            fontSize: 10.5,
            fontWeight: 700
          }}
        >
          <AlertCircle size={13} />
          <span>
            {isArabic
              ? 'الصورة محفوظة على هذا الجهاز فقط حتى يتم ربط Supabase، ولا يراها العميل الآن.'
              : 'Saved on this device only until Supabase is connected. Customers cannot see it yet.'}
          </span>
        </div>
      )}

      {cameraError && (
        <div
          role="alert"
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

          {isPrivateDocumentValue(value) ? (
            <button
              type='button'
              onClick={openPrivateDocument}
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: 6,
                border: '1px solid #86efac',
                background: '#fff',
                color: '#14532d'
              }}
            >
              {isArabic ? 'عرض المستند' : 'View document'}
            </button>
          ) : value.startsWith('data:image/') || value.startsWith('http') ? (
            <img
              src={value}
              alt={label}
              style={{
                width: 42,
                height: 32,
                objectFit: 'cover',
                borderRadius: 5,
                border: '1px solid #bbf7d0'
              }}
            />
          ) : null}
        </div>
      )}

      {cameraModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={translate(language, 'mobileCameraLens')}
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
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                {capturedPreview
                  ? translate(language, 'cameraPreviewTitle')
                  : translate(language, 'mobileCameraLens')}
              </strong>

              <button
                type="button"
                className="tavila-role-chip"
                disabled={isUploading}
                onClick={() => {
                  stopCameraStream();
                  setCapturedPreview('');
                  setCameraError('');
                  setCameraModalOpen(false);
                }}
              >
                <X size={14} />
              </button>
            </div>

            {cameraError ? (
              <p
                role="alert"
                style={{
                  color: '#b91c1c',
                  fontSize: 11.5,
                  fontWeight: 700
                }}
              >
                {cameraError}
              </p>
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

                <div
                  style={{
                    display: 'flex',
                    gap: 6,
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                  }}
                >
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={startLiveCamera}
                    disabled={isUploading}
                  >
                    <RotateCcw
                      size={13}
                      style={{ verticalAlign: 'middle' }}
                    />{' '}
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
              disabled={isUploading}
              onClick={() => nativeCaptureRef.current?.click()}
            >
              {isArabic
                ? 'فتح كاميرا النظام مباشرة'
                : 'Open Native Device Camera'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
