import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../api';
import type { Bin, RecyclingPoint } from '../api';
import { binCode, hoursAgo, label, reportCode, titleCase } from '../format';

// Wireframe 1 (UC-07): Report a Problem.
const CATEGORIES: { value: string; text: string }[] = [
  { value: 'FULL_BIN', text: 'Full bin' },
  { value: 'OVERFLOW', text: 'Overflow' },
  { value: 'DAMAGED_BIN', text: 'Damaged bin' },
  { value: 'CONTAMINATION', text: 'Contamination' },
  { value: 'ILLEGAL_DUMPING', text: 'Illegal dumping' },
  { value: 'OTHER', text: 'Other' },
];
const MAX_PHOTO = 5 * 1024 * 1024;

export function ReportProblemPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [bins, setBins] = useState<Bin[]>([]);
  const [pointId, setPointId] = useState('');
  const [binId, setBinId] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<{ id: number; category: string; createdAt: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // FR-11: the point and bin come from a scanned QR code (?qr=...) or from the Recycling Points page (?point=&bin=).
  useEffect(() => {
    api.getPoints().then(setPoints).catch((e) => setFormError(e.message));
    const qr = params.get('qr');
    if (qr) {
      api
        .getBinByQr(qr)
        .then((b) => {
          setPointId(String(b.point_id));
          setBinId(String(b.bin_id));
        })
        .catch(() => setFormError('That QR code was not recognised. Pick the point and bin yourself.'));
    } else {
      if (params.get('point')) setPointId(params.get('point')!);
      if (params.get('bin')) setBinId(params.get('bin')!);
    }
  }, [params]);

  useEffect(() => {
    if (!pointId) {
      setBins([]);
      return;
    }
    api.getBins(Number(pointId)).then(setBins).catch((e) => setFormError(e.message));
  }, [pointId]);

  function pickPhoto(file: File | undefined) {
    setErrors((e) => ({ ...e, photo: '' }));
    if (!file) return;
    // E1: an invalid file is rejected and the other fields stay filled in.
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setErrors((e) => ({ ...e, photo: 'Photo must be a JPG or PNG image.' }));
      return;
    }
    if (file.size > MAX_PHOTO) {
      setErrors((e) => ({ ...e, photo: 'Photo must be 5 MB or smaller.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result));
      setPhotoName(file.name);
    };
    reader.readAsDataURL(file);
  }

  async function submit(confirmDuplicate: boolean) {
    setFormError(null);
    const next: Record<string, string> = {};
    if (!pointId) next.point_id = 'Choose a recycling point.';
    if (!category) next.category = 'Choose a category.'; // E2
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const { reportId } = await api.submitReport({
        point_id: Number(pointId),
        bin_id: binId ? Number(binId) : undefined,
        category,
        description,
        photo: photo ?? undefined,
        confirmDuplicate,
      });
      navigate('/my-reports', { state: { submitted: reportId } });
    } catch (err) {
      if (err instanceof ApiError && err.body.duplicate) {
        setDuplicate({
          id: Number(err.body.existingReportId),
          category,
          createdAt: String(err.body.existingCreatedAt ?? ''),
        });
      } else if (err instanceof ApiError && typeof err.body.field === 'string') {
        setErrors({ [err.body.field]: err.message });
      } else {
        setFormError(err instanceof Error ? err.message : 'Could not submit the report.');
      }
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(false);
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1>Report a Problem</h1>
      <p className="hint">Tell the sustainability office about a bin or waste problem.</p>
      {formError && <p className="error">{formError}</p>}

      <form onSubmit={handleSubmit} className="panel" noValidate>
        <label>
          Recycling point *
          <select
            value={pointId}
            className={errors.point_id ? 'field-error' : undefined}
            onChange={(e) => {
              setPointId(e.target.value);
              setBinId('');
              setDuplicate(null);
            }}
          >
            <option value="">Select a recycling point</option>
            {points.map((p) => (
              <option key={p.point_id} value={p.point_id}>
                {p.name}
              </option>
            ))}
          </select>
          {errors.point_id && <span className="error">{errors.point_id}</span>}
        </label>

        <label>
          Bin (optional)
          <select
            value={binId}
            onChange={(e) => {
              setBinId(e.target.value);
              setDuplicate(null);
            }}
            disabled={!pointId}
          >
            <option value="">Not sure / no specific bin</option>
            {bins.map((b) => (
              <option key={b.bin_id} value={b.bin_id}>
                {titleCase(b.waste_type)} · {binCode(b.bin_id)}
              </option>
            ))}
          </select>
        </label>

        <fieldset className={errors.category ? 'field-error' : undefined} style={{ border: 'none', padding: 0, margin: '12px 0' }}>
          <legend>Category *</legend>
          <div className="check-group">
            {CATEGORIES.map((c) => (
              <label key={c.value} className="check-row">
                <input
                  type="radio"
                  name="category"
                  value={c.value}
                  checked={category === c.value}
                  onChange={() => {
                    setCategory(c.value);
                    setDuplicate(null);
                    setErrors((e) => ({ ...e, category: '' }));
                  }}
                />
                {c.text}
              </label>
            ))}
          </div>
          {errors.category && <span className="error">{errors.category}</span>}
        </fieldset>

        <label>
          Description
          <textarea
            maxLength={500}
            placeholder="Bags piled next to the bin…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <span className="hint" style={{ float: 'right' }}>
            {description.length} / 500
          </span>
        </label>

        <div style={{ clear: 'both' }}>
          <span>Photo (optional)</span>
          <div
            className={`panel${errors.photo ? ' field-error' : ''}`}
            style={{ textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed', marginTop: 4 }}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickPhoto(e.dataTransfer.files[0]);
            }}
          >
            {photo ? (
              <>
                <img src={photo} alt="Selected" style={{ maxHeight: 120, maxWidth: '100%' }} />
                <div className="hint">
                  {photoName}{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhoto(null);
                      setPhotoName('');
                    }}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <>
                📷 Drag a photo here or click to upload
                <div className="hint">JPG or PNG, max 5 MB</div>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
          {errors.photo && <span className="error">{errors.photo}</span>}
        </div>

        {duplicate && (
          <div className="panel" style={{ background: 'var(--warning-bg)' }} role="alert">
            <strong>
              Possible duplicate: report #{reportCode(duplicate.id)} ({label(duplicate.category)}
              {binId ? `, ${binCode(Number(binId))}` : ''}) was submitted {duplicate.createdAt ? hoursAgo(duplicate.createdAt) : 'recently'}.
            </strong>
            <p>You can still submit if this is a different problem.</p>
          </div>
        )}

        <div className="toolbar">
          <button type="submit" disabled={busy} onClick={duplicate ? (e) => { e.preventDefault(); void submit(true); } : undefined}>
            {duplicate ? 'Submit anyway' : 'Submit report'}
          </button>
          <button type="button" onClick={() => navigate('/my-reports')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
