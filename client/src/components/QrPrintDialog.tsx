import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Bin } from '../api';
import { binCode, titleCase } from '../format';

// FR-11: each bin has a QR code to print and stick on the bin. Scanning it opens Report a Problem with the bin filled in.
export const reportUrlFor = (qrCode: string) => `${window.location.origin}/report?qr=${encodeURIComponent(qrCode)}`;

interface Props {
  pointName: string;
  bins: Bin[];
  onClose: () => void;
}

export function QrPrintDialog({ pointName, bins, onClose }: Props) {
  const [images, setImages] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      bins.map(async (b) => [b.bin_id, await QRCode.toDataURL(reportUrlFor(b.qr_code), { width: 400, margin: 1, errorCorrectionLevel: 'M' })] as const)
    )
      .then((pairs) => !cancelled && setImages(Object.fromEntries(pairs)))
      .catch(() => !cancelled && setError('Could not create the QR code.'));
    return () => {
      cancelled = true;
    };
  }, [bins]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="qr-overlay" role="dialog" aria-modal="true" aria-label="Print QR codes">
      <div className="qr-dialog">
        <div className="toolbar no-print">
          <strong>QR codes · {pointName}</strong>
          <button type="button" onClick={() => window.print()} disabled={Object.keys(images).length < bins.length}>
            Print
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="qr-sheet">
          {bins.map((b) => (
            <figure key={b.bin_id} className="qr-label">
              {images[b.bin_id] ? <img src={images[b.bin_id]} alt={`QR code for bin ${binCode(b.bin_id)}`} /> : <div className="qr-wait">…</div>}
              <figcaption>
                <strong>
                  {binCode(b.bin_id)} · {titleCase(b.waste_type)}
                </strong>
                <div>{pointName}</div>
                <div className="qr-help">Scan to report a problem with this bin</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
