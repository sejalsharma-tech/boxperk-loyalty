import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, AlertCircle } from 'lucide-react';

interface QrScannerModalProps {
  onScanSuccess: (extractedCode: string) => void;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ onScanSuccess, onClose }) => {
  const [cameraError, setCameraError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const elementId = 'boxperk-qr-reader';
    const html5QrCode = new Html5Qrcode(elementId);
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          // Support both full URLs (http://.../?code=XXXX-XXXX-XXXX) and raw serial strings
          let serial = decodedText.trim();
          try {
            const url = new URL(decodedText);
            const paramCode = url.searchParams.get('code');
            if (paramCode) serial = paramCode;
          } catch {
            // Not a URL; use raw decoded text
          }

          html5QrCode
            .stop()
            .then(() => {
              onScanSuccess(serial.toUpperCase());
            })
            .catch(() => {
              onScanSuccess(serial.toUpperCase());
            });
        },
        () => {
          // Ignore per-frame non-detection noise
        }
      )
      .catch(() => {
        setCameraError(
          'Camera permission denied or no webcam detected. You can still type the 12-character serial manually.'
        );
      });

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-up">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-aubergine/20">
        <div className="bg-aubergine text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-brand-yellow" />
            <h3 className="font-extrabold text-base">Scan Box Seal QR Code</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-xs text-gray-600 mb-4 text-center">
            Point your camera at the QR label printed inside your Khulja Reward package seal.
          </p>

          {cameraError ? (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{cameraError}</span>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border-2 border-aubergine bg-black">
              <div id="boxperk-qr-reader" className="w-full" />
            </div>
          )}

          <button
            onClick={onClose}
            className="mt-5 w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-aubergine font-bold text-sm transition cursor-pointer"
          >
            Cancel &amp; Enter Manually
          </button>
        </div>
      </div>
    </div>
  );
};
