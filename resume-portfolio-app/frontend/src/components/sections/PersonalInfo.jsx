import { useRef, useState } from 'react'
import SectionHeader from '../ui/SectionHeader'
import PhotoCropModal from '../ui/PhotoCropModal'

const COUNTRY_CODES = [
  '+91', '+1', '+44', '+61', '+971', '+65', '+49', '+33', '+81', '+86',
  '+7', '+55', '+27', '+234', '+92', '+880', '+94', '+977', '+60', '+62'
]

export default function PersonalInfo({
  personal,
  onChange,
  getError,
  onTouch,
  photoShape = 'circle',
  onShapeChange
}) {
  const fileInputRef = useRef(null)
  const [cropSource, setCropSource] = useState(null)

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    e.target.value = '' // allow re-selecting the same file later
    if (!file) return
    if (!file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setCropSource(ev.target.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleApplyCrop = (croppedDataUrl, chosenShape) => {
    onChange('photoUrl', croppedDataUrl)
    if (onShapeChange && chosenShape) {
      onShapeChange(chosenShape)
    }
    setCropSource(null)
  }

  return (
    <div className="card" id="section-personal">
      <SectionHeader step="1" title="Personal Information" subtitle="Your contact and profile details" />
      <div className="card-body form-stack">

        {/* Profile Photo */}
        <div>
          <label className="field" style={{ marginBottom: 6, fontSize: 12.5, fontWeight: 600, display: 'block' }}>
            Profile Photo <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>(optional · supports crop &amp; alignment)</span>
          </label>
          <div
            className="photo-upload-row"
            onClick={() => fileInputRef.current?.click()}
          >
            {personal.photoUrl ? (
              <img src={personal.photoUrl} alt="Profile" className="photo-avatar" />
            ) : (
              <div className="photo-avatar-placeholder">👤</div>
            )}
            <div className="photo-upload-text">
              <div className="photo-upload-label">
                {personal.photoUrl ? 'Click to upload a different photo' : 'Click to upload photo'}
              </div>
              <div className="photo-upload-sub">JPG, PNG or WEBP · Interactive cropper opens automatically</div>
            </div>
            {personal.photoUrl && (
              <div className="photo-upload-actions" onClick={e => e.stopPropagation()}>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => setCropSource(personal.photoUrl)}
                  title="Crop, zoom, rotate, or align this photo"
                >
                  ✂️ Crop / Align
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => onChange('photoUrl', '')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoChange}
          />
        </div>

        {cropSource && (
          <PhotoCropModal
            imageSrc={cropSource}
            initialShape={photoShape}
            onCancel={() => setCropSource(null)}
            onApply={handleApplyCrop}
            onShapeChange={onShapeChange}
          />
        )}

        {/* Full Name */}
        <div className="field">
          <label>Full Name <span className="required">*</span></label>
          <input
            type="text"
            value={personal.fullName}
            onChange={e => onChange('fullName', e.target.value)}
            onBlur={() => onTouch('fullName')}
            placeholder="e.g. Sri"
            className={getError('fullName') ? 'error' : ''}
          />
          {getError('fullName') && <div className="field-error">⚠ {getError('fullName')}</div>}
        </div>

        {/* Email */}
        <div className="field">
          <label>Email Address <span className="required">*</span></label>
          <input
            type="email"
            value={personal.email}
            onChange={e => onChange('email', e.target.value)}
            onBlur={() => onTouch('email')}
            placeholder="sri@example.com"
            className={getError('email') ? 'error' : ''}
          />
          {getError('email') && <div className="field-error">⚠ {getError('email')}</div>}
        </div>

        {/* Phone with country code */}
        <div className="field">
          <label>Phone Number</label>
          <div className="phone-row">
            <select
              className="country-code-select"
              style={{ width: 90, padding: '10px 8px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13.5, background: 'var(--surface)', outline: 'none', cursor: 'pointer' }}
              value={personal.countryCode}
              onChange={e => onChange('countryCode', e.target.value)}
            >
              {COUNTRY_CODES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <input
                type="tel"
                value={personal.phone}
                onChange={e => onChange('phone', e.target.value)}
                placeholder="98765 43210"
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="field">
          <label>Location</label>
          <input
            type="text"
            value={personal.location}
            onChange={e => onChange('location', e.target.value)}
            placeholder="Chennai, Tamil Nadu"
          />
        </div>

        {/* Social links */}
        <div className="section-divider">
          <span className="section-divider-label">Online Profiles (Optional)</span>
          <div className="section-divider-line" />
        </div>

        <div className="grid-2">
          <div className="field">
            <label>
              LinkedIn URL <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>(optional)</span>
            </label>
            <input
              type="text"
              inputMode="url"
              value={personal.linkedin || ''}
              onChange={e => onChange('linkedin', e.target.value)}
              placeholder="linkedin.com/in/sri"
            />
          </div>
          <div className="field">
            <label>
              GitHub URL <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>(optional)</span>
            </label>
            <input
              type="text"
              inputMode="url"
              value={personal.github || ''}
              onChange={e => onChange('github', e.target.value)}
              placeholder="github.com/sri"
            />
          </div>
        </div>

        <div className="field">
          <label>
            Portfolio / Website URL <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>(optional)</span>
          </label>
          <input
            type="text"
            inputMode="url"
            value={personal.portfolio || ''}
            onChange={e => onChange('portfolio', e.target.value)}
            placeholder="Optional — e.g. https://sri.dev (leave blank if none)"
          />
          <div className="field-hint">
            Leave blank if you don&apos;t have a portfolio or website — nothing will appear on your resume.
          </div>
        </div>

      </div>
    </div>
  )
}
