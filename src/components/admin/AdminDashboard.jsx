'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  Users,
  Trophy,
  MapPin,
  Image as ImageIcon,
  Globe,
  LogOut,
  Search,
  Lock,
  Trash2,
  Plus,
  Save,
  RefreshCw,
  Upload,
  MessageCircle,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';
import styles from './admin.module.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'trials', label: 'Trial Bookings', icon: ClipboardList },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'staff', label: 'Owner & Coaches', icon: Users },
  { id: 'programmes', label: 'Programmes', icon: Trophy },
  { id: 'media', label: 'Photos & Videos', icon: ImageIcon },
  { id: 'locations', label: 'Locations & Times', icon: MapPin },
  { id: 'settings', label: 'About, Socials & FAQs', icon: Globe },
];

export default function AdminDashboard() {
  const [token, setToken] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [trials, setTrials] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [content, setContent] = useState(null);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [settingsSub, setSettingsSub] = useState('about');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const loadDashboard = useCallback(async () => {
    try {
      const [dash, trRes, enqRes] = await Promise.all([
        apiClient.getAdminDashboard(),
        apiClient.getAdminTrials({ search, status: statusFilter }),
        apiClient.getAdminEnquiries(),
      ]);
      setStats(dash.stats);
      setContent(dash.content);
      setTrials(trRes.trials || []);
      setEnquiries(enqRes.enquiries || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem('turfplay_admin_token');
        setToken(null);
      }
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const saved = localStorage.getItem('turfplay_admin_token');
    if (saved) setToken(saved);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    if (token) loadDashboard();
  }, [token, loadDashboard]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await apiClient.adminLogin(email, password);
      localStorage.setItem('turfplay_admin_token', res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('turfplay_admin_token');
    setToken(null);
  };

  const handleTrialStatus = async (id, nextStatus) => {
    try {
      await apiClient.updateTrialStatus(id, nextStatus);
      notify(`Trial updated to ${nextStatus}`);
      loadDashboard();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleEnquiryStatus = async (id, nextStatus) => {
    try {
      await apiClient.updateEnquiryStatus(id, nextStatus);
      notify(`Enquiry marked ${nextStatus}`);
      loadDashboard();
    } catch (err) {
      notify(err.message);
    }
  };

  const saveSection = async (sectionName, data) => {
    try {
      await apiClient.updateSiteContent(sectionName, data);
      notify(`Saved ${sectionName} changes live!`);
      loadDashboard();
    } catch (err) {
      notify(err.message || 'Could not save changes');
    }
  };

  if (!authReady) return null;

  if (!token) {
    return (
      <div className={styles.loginPage}>
        <form onSubmit={handleLogin} className={`tp-glass ${styles.loginCard}`}>
          <div className={styles.loginIcon}>
            <Lock size={24} />
          </div>
          <h1>TFP Academy Owner Portal</h1>
          <p className={styles.loginSub}>
            Sign in to update photos, coaching staff, programmes, schedules, and view parent trial bookings.
          </p>

          <label className={styles.field}>
            <span>Admin Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@turfplay.local"
            />
          </label>

          <label className={styles.field}>
            <span>Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </label>

          {loginError && <p className={styles.err}>{loginError}</p>}

          <button type="submit" disabled={loggingIn} className="tp-btn-primary" style={{ width: '100%' }}>
            {loggingIn ? 'Signing In...' : 'Sign In to TFP Portal'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <div className="tp-container">
        <div className={styles.topBar}>
          <div>
            <span className="tp-eyebrow">TFP Football Academy CMS</span>
            <h1 className="tp-section-title">Owner &amp; Staff Management Portal</h1>
          </div>

          <div className={styles.topActions}>
            <button type="button" onClick={loadDashboard} className="tp-btn-secondary">
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            <button type="button" onClick={handleLogout} className="tp-btn-secondary">
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {toast && <div className={styles.toast}>{toast}</div>}

        <div className={styles.tabBar}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`${styles.tabBtn} ${tab === id ? styles.tabActive : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && stats && (
          <div className={styles.overviewWrap}>
            <div className={styles.kpiGrid}>
              <div className={`tp-glass ${styles.kpiCard}`}>
                <span>Trial Requests</span>
                <strong>{stats.totalTrials ?? 0}</strong>
              </div>
              <div className={`tp-glass ${styles.kpiCard}`}>
                <span>Pending Trials</span>
                <strong>{stats.pendingTrials ?? 0}</strong>
              </div>
              <div className={`tp-glass ${styles.kpiCard}`}>
                <span>New Enquiries</span>
                <strong>{stats.newEnquiries ?? 0}</strong>
              </div>
              <div className={`tp-glass ${styles.kpiCard}`}>
                <span>Active Programmes</span>
                <strong>{content?.programmes?.length ?? 0}</strong>
              </div>
              <div className={`tp-glass ${styles.kpiCard}`}>
                <span>Coaching Team</span>
                <strong>{(content?.coaches?.length ?? 0) + 1}</strong>
              </div>
            </div>

            <div className={`tp-glass ${styles.panel}`}>
              <h3>Latest Parent Trial Requests</h3>
              <TrialsTable trials={trials.slice(0, 8)} onStatusChange={handleTrialStatus} />
            </div>
          </div>
        )}

        {/* TRIAL BOOKINGS */}
        {tab === 'trials' && (
          <div className={`tp-glass ${styles.panel}`}>
            <div className={styles.filterRow}>
              <div className={styles.searchWrap}>
                <Search size={15} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Trial ID, parent name, child name, phone..."
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={styles.filterInput}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="attended">Attended</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <TrialsTable trials={trials} onStatusChange={handleTrialStatus} />
          </div>
        )}

        {/* ENQUIRIES */}
        {tab === 'enquiries' && (
          <div className={`tp-glass ${styles.panel}`}>
            <h3>Parent Enquiries</h3>
            {enquiries.length === 0 ? (
              <p className={styles.muted}>No parent enquiries submitted yet.</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Parent</th>
                      <th>Topic</th>
                      <th>Message</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((eq) => (
                      <tr key={eq._id || eq.enquiryId}>
                        <td><strong>{eq.enquiryId}</strong></td>
                        <td>
                          <div>{eq.name}</div>
                          <small className={styles.muted}>{eq.email} {eq.phone ? `• ${eq.phone}` : ''}</small>
                        </td>
                        <td>{eq.topic}</td>
                        <td style={{ maxWidth: '320px' }}>{eq.message}</td>
                        <td>
                          <select
                            value={eq.status}
                            onChange={(e) => handleEnquiryStatus(eq._id || eq.enquiryId, e.target.value)}
                            className={styles.statusSelect}
                          >
                            <option value="new">New</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* OWNER & COACHES CMS */}
        {tab === 'staff' && content && (
          <div className={styles.overviewWrap}>
            <div className={`tp-glass ${styles.panel}`}>
              <h3>Owner / Founder Profile</h3>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Your Name</span>
                  <input
                    type="text"
                    value={content.owner?.name || ''}
                    onChange={(e) => setContent({ ...content, owner: { ...content.owner, name: e.target.value } })}
                  />
                </label>
                <label className={styles.field}>
                  <span>Title / Role</span>
                  <input
                    type="text"
                    value={content.owner?.title || ''}
                    onChange={(e) => setContent({ ...content, owner: { ...content.owner, title: e.target.value } })}
                  />
                </label>
                <label className={styles.field}>
                  <span>Experience Badge</span>
                  <input
                    type="text"
                    value={content.owner?.experience || ''}
                    onChange={(e) => setContent({ ...content, owner: { ...content.owner, experience: e.target.value } })}
                  />
                </label>
                <PhotoUploadField
                  label="Owner Portrait Photo"
                  value={content.owner?.photo || ''}
                  onChange={(url) => setContent({ ...content, owner: { ...content.owner, photo: url } })}
                  onNotify={notify}
                />
              </div>

              <label className={styles.field}>
                <span>Coaching Philosophy Quote</span>
                <input
                  type="text"
                  value={content.owner?.quote || ''}
                  onChange={(e) => setContent({ ...content, owner: { ...content.owner, quote: e.target.value } })}
                />
              </label>

              <label className={styles.field}>
                <span>Owner Bio &amp; Coaching Background</span>
                <textarea
                  rows={3}
                  className={styles.textarea}
                  value={content.owner?.bio || ''}
                  onChange={(e) => setContent({ ...content, owner: { ...content.owner, bio: e.target.value } })}
                />
              </label>

              <button type="button" onClick={() => saveSection('owner', content.owner)} className="tp-btn-primary" style={{ alignSelf: 'flex-start' }}>
                <Save size={15} /> Save Owner Profile
              </button>
            </div>

            <div className={`tp-glass ${styles.panel}`}>
              <h3>Coaching Team Members</h3>
              <CoachesEditor
                coaches={content.coaches || []}
                onSave={(updated) => saveSection('coaches', updated)}
                onNotify={notify}
              />
            </div>
          </div>
        )}

        {/* PROGRAMMES CMS */}
        {tab === 'programmes' && content && (
          <div className={`tp-glass ${styles.panel}`}>
            <h3>Programmes &amp; Age Groups</h3>
            <ProgrammesEditor
              programmes={content.programmes || []}
              onSave={(updated) => saveSection('programmes', updated)}
              onNotify={notify}
            />
          </div>
        )}

        {/* PHOTOS & VIDEOS CMS */}
        {tab === 'media' && content && (
          <div className={styles.overviewWrap}>
            <div className={`tp-glass ${styles.panel}`}>
              <h3>Player &amp; Academy Photo Gallery</h3>
              <GalleryEditor
                items={content.gallery || []}
                onSave={(updated) => saveSection('gallery', updated)}
                onNotify={notify}
              />
            </div>

            <div className={`tp-glass ${styles.panel}`}>
              <h3>Training &amp; Match Highlight Videos</h3>
              <VideosEditor
                videos={content.videos || []}
                onSave={(updated) => saveSection('videos', updated)}
                onNotify={notify}
              />
            </div>
          </div>
        )}

        {/* LOCATIONS & SCHEDULES CMS */}
        {tab === 'locations' && content && (
          <div className={`tp-glass ${styles.panel}`}>
            <h3>Training Locations &amp; Weekly Schedules</h3>
            <LocationsEditor
              locations={content.locations || []}
              onSave={(updated) => saveSection('locations', updated)}
            />
          </div>
        )}

        {/* ABOUT, SOCIALS, FAQS & REVIEWS */}
        {tab === 'settings' && content && (
          <div className={`tp-glass ${styles.panel}`}>
            <div className={styles.cmsSubNav}>
              {[
                ['about', 'About TFP & Achievements'],
                ['contact', 'Contact & Social Media'],
                ['faqs', 'Parent FAQs'],
                ['reviews', 'Parent Testimonials'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSettingsSub(key)}
                  className={`${styles.cmsPill} ${settingsSub === key ? styles.cmsPillActive : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {settingsSub === 'about' && (
              <div className={styles.cmsForm}>
                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    <span>Section Heading</span>
                    <input
                      type="text"
                      value={content.about?.heading || ''}
                      onChange={(e) => setContent({ ...content, about: { ...content.about, heading: e.target.value } })}
                    />
                  </label>
                  <PhotoUploadField
                    label="About TFP Photo"
                    value={content.about?.image || ''}
                    onChange={(url) => setContent({ ...content, about: { ...content.about, image: url } })}
                    onNotify={notify}
                  />
                </div>
                <label className={styles.field}>
                  <span>Our Story</span>
                  <textarea
                    rows={3}
                    className={styles.textarea}
                    value={content.about?.story || ''}
                    onChange={(e) => setContent({ ...content, about: { ...content.about, story: e.target.value } })}
                  />
                </label>
                <label className={styles.field}>
                  <span>Coaching Philosophy</span>
                  <textarea
                    rows={3}
                    className={styles.textarea}
                    value={content.about?.philosophy || ''}
                    onChange={(e) => setContent({ ...content, about: { ...content.about, philosophy: e.target.value } })}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveSection('about', content.about)}
                  className="tp-btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  <Save size={15} /> Save About TFP
                </button>
              </div>
            )}

            {settingsSub === 'contact' && (
              <div className={styles.cmsForm}>
                <div className={styles.formGrid}>
                  {[
                    ['venueName', 'Academy Name'],
                    ['phone', 'Phone Number'],
                    ['whatsapp', 'WhatsApp Number (with country code, digits only)'],
                    ['email', 'Admissions Email'],
                    ['address', 'Primary Address'],
                    ['instagram', 'Instagram URL'],
                    ['youtube', 'YouTube URL'],
                    ['facebook', 'Facebook URL'],
                  ].map(([key, label]) => (
                    <label key={key} className={styles.field}>
                      <span>{label}</span>
                      <input
                        type="text"
                        value={content.contact?.[key] || ''}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            contact: { ...content.contact, [key]: e.target.value, isPlaceholder: false },
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => saveSection('contact', content.contact)}
                  className="tp-btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  <Save size={15} /> Save Contact &amp; Social Links
                </button>
              </div>
            )}

            {settingsSub === 'faqs' && (
              <SimpleListEditor
                items={content.faqs || []}
                fields={[
                  ['question', 'Question'],
                  ['answer', 'Answer'],
                ]}
                template={{ id: `faq-${Date.now()}`, question: 'New Parent Question?', answer: 'Helpful answer...' }}
                onSave={(updated) => saveSection('faqs', updated)}
              />
            )}

            {settingsSub === 'reviews' && (
              <SimpleListEditor
                items={content.reviews || []}
                fields={[
                  ['name', 'Parent / Player Label'],
                  ['text', 'Quote'],
                  ['rating', 'Stars (1–5)'],
                ]}
                template={{ id: `rev-${Date.now()}`, name: 'Parent Name', rating: 5, text: 'Great coaching!', initials: 'PN', isDemo: false }}
                onSave={(updated) => saveSection('reviews', updated)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PhotoUploadField({ label, value, onChange, onNotify }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await apiClient.uploadAdminPhoto(file.name, reader.result);
          onChange(res.url);
          onNotify('Photo uploaded!');
        } catch (err) {
          onNotify(err.message || 'Upload failed');
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploading(false);
    }
  };

  return (
    <div className={styles.field}>
      <span>{label}</span>
      <div className={styles.uploadRow}>
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/uploads/... or /assets/images/..." />
        <label className={styles.uploadBtn}>
          <Upload size={14} />
          <span>{uploading ? '...' : 'Upload'}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} hidden />
        </label>
      </div>
    </div>
  );
}

function TrialsTable({ trials, onStatusChange }) {
  if (!trials.length) {
    return <p className={styles.muted}>No trial requests submitted yet.</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Ref</th>
            <th>Player (Child)</th>
            <th>Parent</th>
            <th>Programme &amp; Venue</th>
            <th>Preferred Date</th>
            <th>Status</th>
            <th>WhatsApp</th>
          </tr>
        </thead>
        <tbody>
          {trials.map((t) => {
            const wa = `https://wa.me/${String(t.mobile || '').replace(/\D/g, '')}?text=${encodeURIComponent(
              `Hi ${t.parentName}, your trial for ${t.playerName} (${t.trialId}) at TFP Football Academy is scheduled for ${t.preferredDate}!`
            )}`;
            return (
              <tr key={t._id || t.trialId}>
                <td><strong>{t.trialId}</strong></td>
                <td>
                  <div><strong>{t.playerName}</strong> (Age {t.playerAge})</div>
                  {t.notes && <small className={styles.muted}>{t.notes}</small>}
                </td>
                <td>
                  <div>{t.parentName}</div>
                  <small className={styles.muted}>{t.mobile} &bull; {t.email}</small>
                </td>
                <td>
                  <div>{t.programmeName}</div>
                  <small className={styles.muted}>{t.locationName}</small>
                </td>
                <td>
                  <div>{t.preferredDate}</div>
                  <small className={styles.muted}>{t.preferredSession}</small>
                </td>
                <td>
                  <select
                    value={t.status}
                    onChange={(e) => onStatusChange(t._id || t.trialId, e.target.value)}
                    className={styles.statusSelect}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="attended">Attended</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td>
                  <a href={wa} target="_blank" rel="noreferrer" className={styles.waPill} title="Message parent on WhatsApp">
                    <MessageCircle size={14} />
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CoachesEditor({ coaches, onSave, onNotify }) {
  const [list, setList] = useState(coaches);
  useEffect(() => setList(coaches), [coaches]);

  const update = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((c, idx) => (
        <div key={c.id || idx} className={styles.cmsCard}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Coach Name</span>
              <input value={c.name || ''} onChange={(e) => update(idx, 'name', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Role / Age Group</span>
              <input value={c.role || ''} onChange={(e) => update(idx, 'role', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>License / Qualification</span>
              <input value={c.license || ''} onChange={(e) => update(idx, 'license', e.target.value)} />
            </label>
            <PhotoUploadField
              label="Coach Photo"
              value={c.photo || ''}
              onChange={(url) => update(idx, 'photo', url)}
              onNotify={onNotify}
            />
            <label className={styles.field}>
              <span>Coaching Focus</span>
              <input value={c.specialty || ''} onChange={(e) => update(idx, 'specialty', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Short Bio</span>
              <input value={c.bio || ''} onChange={(e) => update(idx, 'bio', e.target.value)} />
            </label>
          </div>
          <button type="button" onClick={() => setList(list.filter((_, i) => i !== idx))} className={styles.delBtn} aria-label="Remove coach">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className={styles.cmsActions}>
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                id: `coach-${Date.now()}`,
                name: 'New Coach',
                role: 'Academy Coach',
                license: 'Licensed Coach',
                specialty: 'Technical Development',
                bio: 'Coach bio...',
                photo: '/assets/images/about-ball-net.jpg',
              },
            ])
          }
          className="tp-btn-secondary"
        >
          <Plus size={15} /> Add Coach
        </button>
        <button type="button" onClick={() => onSave(list)} className="tp-btn-primary">
          <Save size={15} /> Save Coaching Team
        </button>
      </div>
    </div>
  );
}

function ProgrammesEditor({ programmes, onSave, onNotify }) {
  const [list, setList] = useState(programmes);
  useEffect(() => setList(programmes), [programmes]);

  const update = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((p, idx) => (
        <div key={p.id || idx} className={styles.cmsCard}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Programme Title</span>
              <input value={p.name || ''} onChange={(e) => update(idx, 'name', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Age Group</span>
              <input value={p.ageGroup || ''} onChange={(e) => update(idx, 'ageGroup', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Schedule Summary</span>
              <input value={p.scheduleSummary || ''} onChange={(e) => update(idx, 'scheduleSummary', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Coach Ratio</span>
              <input value={p.coachRatio || ''} onChange={(e) => update(idx, 'coachRatio', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Subtitle</span>
              <input value={p.subtitle || ''} onChange={(e) => update(idx, 'subtitle', e.target.value)} />
            </label>
            <PhotoUploadField
              label="Programme Photo"
              value={p.image || ''}
              onChange={(url) => update(idx, 'image', url)}
              onNotify={onNotify}
            />
            <label className={styles.field} style={{ gridColumn: '1 / -1' }}>
              <span>What We Offer (comma-separated)</span>
              <input
                value={(p.features || []).join(', ')}
                onChange={(e) =>
                  update(
                    idx,
                    'features',
                    e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  )
                }
              />
            </label>
          </div>
          <button type="button" onClick={() => setList(list.filter((_, i) => i !== idx))} className={styles.delBtn} aria-label="Remove programme">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className={styles.cmsActions}>
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                id: `prog-${Date.now()}`,
                ageGroup: 'Ages 8–10',
                name: 'New Programme',
                subtitle: 'Training overview',
                scheduleSummary: 'Mon & Wed • 5:00 PM',
                coachRatio: '1:10 Coach Ratio',
                image: '/assets/images/gallery-pitch-wide.jpg',
                features: ['Ball mastery drills', 'Small-sided games'],
              },
            ])
          }
          className="tp-btn-secondary"
        >
          <Plus size={15} /> Add Programme
        </button>
        <button type="button" onClick={() => onSave(list)} className="tp-btn-primary">
          <Save size={15} /> Save Programmes
        </button>
      </div>
    </div>
  );
}

function GalleryEditor({ items, onSave, onNotify }) {
  const [list, setList] = useState(items);
  useEffect(() => setList(items), [items]);

  const update = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((item, idx) => (
        <div key={item.id || idx} className={styles.cmsCard}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Photo Title</span>
              <input value={item.title || ''} onChange={(e) => update(idx, 'title', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Category</span>
              <input value={item.category || ''} onChange={(e) => update(idx, 'category', e.target.value)} />
            </label>
            <PhotoUploadField
              label="Photo File / URL"
              value={item.image || ''}
              onChange={(url) => update(idx, 'image', url)}
              onNotify={onNotify}
            />
            <label className={styles.field}>
              <span>Caption</span>
              <input value={item.caption || ''} onChange={(e) => update(idx, 'caption', e.target.value)} />
            </label>
          </div>
          <button type="button" onClick={() => setList(list.filter((_, i) => i !== idx))} className={styles.delBtn} aria-label="Remove photo">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className={styles.cmsActions}>
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                id: `gal-${Date.now()}`,
                title: 'New Academy Photo',
                category: 'Training',
                image: '/assets/images/gallery-pitch-wide.jpg',
                caption: 'Session photo description',
              },
            ])
          }
          className="tp-btn-secondary"
        >
          <Plus size={15} /> Add Photo
        </button>
        <button type="button" onClick={() => onSave(list)} className="tp-btn-primary">
          <Save size={15} /> Save Photo Gallery
        </button>
      </div>
    </div>
  );
}

function VideosEditor({ videos, onSave, onNotify }) {
  const [list, setList] = useState(videos);
  useEffect(() => setList(videos), [videos]);

  const update = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((v, idx) => (
        <div key={v.id || idx} className={styles.cmsCard}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Video Title</span>
              <input value={v.title || ''} onChange={(e) => update(idx, 'title', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>YouTube / Vimeo / MP4 URL</span>
              <input value={v.videoUrl || ''} onChange={(e) => update(idx, 'videoUrl', e.target.value)} placeholder="https://youtube.com/watch?v=..." />
            </label>
            <label className={styles.field}>
              <span>Category &amp; Duration</span>
              <input value={v.category || ''} onChange={(e) => update(idx, 'category', e.target.value)} />
            </label>
            <PhotoUploadField
              label="Thumbnail Image"
              value={v.thumbnail || ''}
              onChange={(url) => update(idx, 'thumbnail', url)}
              onNotify={onNotify}
            />
          </div>
          <button type="button" onClick={() => setList(list.filter((_, i) => i !== idx))} className={styles.delBtn} aria-label="Remove video">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className={styles.cmsActions}>
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                id: `vid-${Date.now()}`,
                title: 'New Match Highlight',
                category: 'Matchday',
                duration: '01:30',
                thumbnail: '/assets/images/gallery-pitch-wide.jpg',
                videoUrl: '',
                description: 'Highlight clip description',
              },
            ])
          }
          className="tp-btn-secondary"
        >
          <Plus size={15} /> Add Video
        </button>
        <button type="button" onClick={() => onSave(list)} className="tp-btn-primary">
          <Save size={15} /> Save Videos
        </button>
      </div>
    </div>
  );
}

function LocationsEditor({ locations, onSave }) {
  const [list, setList] = useState(locations);
  useEffect(() => setList(locations), [locations]);

  const update = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((loc, idx) => (
        <div key={loc.id || idx} className={styles.cmsCard} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Venue Name</span>
              <input value={loc.name || ''} onChange={(e) => update(idx, 'name', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Address</span>
              <input value={loc.address || ''} onChange={(e) => update(idx, 'address', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Surface / Facilities Info</span>
              <input value={loc.surface || ''} onChange={(e) => update(idx, 'surface', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span>Google Maps Directions URL</span>
              <input value={loc.directionsUrl || ''} onChange={(e) => update(idx, 'directionsUrl', e.target.value)} />
            </label>
          </div>
          <div className={styles.field}>
            <span>Weekly Schedule Rows (Day | Age Group | Time, one per line)</span>
            <textarea
              rows={4}
              className={styles.textarea}
              value={(loc.schedules || []).map((s) => `${s.day} | ${s.group} | ${s.time}`).join('\n')}
              onChange={(e) => {
                const parsed = e.target.value
                  .split('\n')
                  .map((line) => line.split('|').map((x) => x.trim()))
                  .filter((parts) => parts.length >= 2 && parts[0])
                  .map(([day, group, time = '']) => ({ day, group, time }));
                update(idx, 'schedules', parsed);
              }}
            />
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onSave(list)} className="tp-btn-primary" style={{ alignSelf: 'flex-start' }}>
        <Save size={15} /> Save Locations &amp; Schedules
      </button>
    </div>
  );
}

function SimpleListEditor({ items, fields, template, onSave }) {
  const [list, setList] = useState(items);
  useEffect(() => setList(items), [items]);

  const updateItem = (idx, key, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [key]: key === 'rating' ? Number(val) : val };
    setList(next);
  };

  return (
    <div className={styles.cmsForm}>
      {list.map((item, idx) => (
        <div key={item.id || idx} className={styles.cmsCard}>
          <div className={styles.formGrid}>
            {fields.map(([key, label]) => (
              <label key={key} className={styles.field}>
                <span>{label}</span>
                <input
                  type={key === 'rating' ? 'number' : 'text'}
                  value={item[key] ?? ''}
                  onChange={(e) => updateItem(idx, key, e.target.value)}
                />
              </label>
            ))}
          </div>
          <button type="button" onClick={() => setList(list.filter((_, i) => i !== idx))} className={styles.delBtn} aria-label="Remove item">
            <Trash2 size={15} />
          </button>
        </div>
      ))}

      <div className={styles.cmsActions}>
        <button type="button" onClick={() => setList([...list, { ...template, id: `${Date.now()}` }])} className="tp-btn-secondary">
          <Plus size={15} /> Add Item
        </button>
        <button type="button" onClick={() => onSave(list)} className="tp-btn-primary">
          <Save size={15} /> Save Changes
        </button>
      </div>
    </div>
  );
}
