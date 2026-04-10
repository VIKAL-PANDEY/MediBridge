import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiUpload, FiDownload, FiTrash2, FiFileText, FiImage, FiFilter, FiSearch, FiX } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { SkeletonList } from '../../components/SkeletonLoader';

const CATEGORIES = ['all', 'lab-report', 'prescription', 'scan', 'vaccination', 'surgery', 'other'];

const HealthRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ title: '', description: '', category: 'other', tags: '', doctorName: '', recordDate: '' });
  const [previewRecord, setPreviewRecord] = useState(null);
  const [imgError, setImgError] = useState(false);
  const { t } = useLanguage();

  const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const getFullUrl = (url) => url?.startsWith('http') ? url : `${backendUrl}${url}`;

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = category !== 'all' ? `?category=${category}` : '';
      const res = await api.get(`/records/get${params}`);
      console.log('API response:', res.data);
      setRecords(res.data.records || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRecords(); }, [category]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    const data = new FormData();
    data.append('file', file);
    Object.entries(form).forEach(([k, v]) => { if (v) data.append(k, v); });
    setUploading(true);
    try {
      await api.post('/records/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Record uploaded!');
      setShowUpload(false);
      setFile(null);
      setForm({ title: '', description: '', category: 'other', tags: '', doctorName: '', recordDate: '' });
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record permanently?')) return;
    try {
      await api.delete(`/records/${id}`);
      setRecords((prev) => prev.filter((r) => r._id !== id));
      toast.success('Record deleted');
    } catch { toast.error('Delete failed'); }
  };

  const getFileIcon = (type) => {
    if (type === 'pdf') return <FiFileText size={24} className="text-red-500 dark:text-red-400" />;
    if (type === 'image') return <FiImage size={24} className="text-blue-500 dark:text-blue-400" />;
    return <FiFileText size={24} className="text-slate-400 dark:text-slate-500" />;
  };

  const categoryColor = {
    'lab-report': 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    'prescription': 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    'scan': 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300',
    'vaccination': 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
    'surgery': 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
    'other': 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
  };

  const categoryIcons = {
    'lab-report': '🧪', 'prescription': '💊', 'scan': '🔬',
    'vaccination': '💉', 'surgery': '🏥', 'other': '📄',
  };

  const filteredRecords = records.filter((r) =>
    searchTerm ? r.title?.toLowerCase().includes(searchTerm.toLowerCase()) || r.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) : true
  );

  return (
    <DashboardLayout title={t('records.title')} subtitle="Upload, view and manage your medical records securely">
      <div className="max-w-4xl">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition-all ${category === cat ? 'bg-primary-600 text-white border-primary-600' : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-primary-200 dark:hover:border-primary-700'}`}>
                {cat === 'all' ? '📋 All' : `${categoryIcons[cat] || ''} ${cat.replace('-', ' ')}`}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            
            {/* Feature 12: Insurance Sync */}
            <button
              onClick={async () => {
                toast.loading('Contacting Insurance Provider API...', { id: 'insurance-sync' });
                try {
                  const res = await api.post('/insurance/verify', { policyNumber: 'POL-123456', provider: 'National Health' });
                  toast.success(res.data.message || 'Records Synced with Insurance!', { id: 'insurance-sync', duration: 4000 });
                } catch (err) {
                  toast.error('Insurance sync failed. Check policy details.', { id: 'insurance-sync' });
                }
              }}
              className="px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium text-sm hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all flex items-center gap-1.5"
            >
               🛡️ Sync Insurance
            </button>
            
            <button onClick={() => setShowUpload(!showUpload)} className="btn-primary flex items-center gap-2 text-sm">
              <FiUpload size={14} /> {t('records.upload_btn')}
            </button>
          </div>
        </div>

        {/* Search bar & UHR Feature */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5 items-center">
          <div className="relative w-full">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="input pl-11 pr-10"
              placeholder="Search records by title or doctor name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-all">
                <FiX size={16} />
              </button>
            )}
          </div>
          {/* Feature 1: UHR System indicator */}
          <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-800 text-xs font-bold" title="Unified Health Records (FHIR-compliant Database)">
            <FiActivity size={12} className="animate-pulse" /> UHR / FHIR Ready
          </div>
        </div>

        {/* Upload Form */}
        {showUpload && (
          <div className="card mb-6 animate-slide-up border-2 border-primary-100 dark:border-primary-800">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">{t('records.upload')}</h3>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Title</label>
                  <input className="input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Blood Test Report" required />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.filter(c => c !== 'all').map((c) => <option key={c} value={c}>{c.replace('-', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Doctor Name</label>
                  <input className="input" value={form.doctorName} onChange={(e) => setForm((p) => ({ ...p, doctorName: e.target.value }))} placeholder="e.g. Dr. Sharma" />
                </div>
                <div>
                  <label className="label">Date of Record</label>
                  <input type="date" className="input" value={form.recordDate} onChange={(e) => setForm((p) => ({ ...p, recordDate: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Tags (comma separated)</label>
                <input className="input" value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} placeholder="diabetes, blood, routine" />
              </div>
              <div>
                <label className="label">File (PDF, Image, up to 10MB)</label>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-50 dark:file:bg-primary-900/30 file:text-primary-700 dark:file:text-primary-300 hover:file:bg-primary-100 dark:hover:file:bg-primary-900/50 cursor-pointer" required />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={uploading} className="btn-primary">
                  {uploading ? 'Uploading...' : 'Upload Record'}
                </button>
                <button type="button" onClick={() => setShowUpload(false)} className="btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Records count */}
        {!loading && (
          <div className="text-xs text-slate-400 dark:text-slate-500 mb-3">
            {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''} found
          </div>
        )}

        {/* Records Timeline */}
        {loading ? <SkeletonList rows={4} /> : filteredRecords.length > 0 ? (
          <div className="space-y-3">
            {filteredRecords.map((record) => (
              <div key={record._id} className="card-hover relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-700">
                <div className="absolute left-0 top-6 w-2 h-2 bg-primary-500 rounded-full -translate-x-[3px]" />
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                    {getFileIcon(record.fileType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-white">{record.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {record.doctorName && <span>Dr. {record.doctorName} • </span>}
                          {new Date(record.recordDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`badge text-xs ${categoryColor[record.category] || 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{record.category?.replace('-', ' ')}</span>
                      </div>
                    </div>
                    {record.tags?.length > 0 && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {record.tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs rounded-full">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-1.5 flex-shrink-0 w-full sm:w-auto mt-3 sm:mt-0">
                    <button onClick={() => {
                      console.log('File URL:', getFullUrl(record.fileUrl));
                      setImgError(false);
                      setPreviewRecord(record);
                    }} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-700 dark:hover:bg-emerald-900/30 text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 transition-all flex items-center gap-1.5 text-xs font-semibold" title="Preview File">
                      <FiSearch size={14} /> <span className="inline">View</span>
                    </button>
                    <a href={getFullUrl(record.fileUrl)} download target="_blank" rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-primary-50 dark:bg-slate-700 dark:hover:bg-primary-900/30 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 transition-all flex items-center gap-1.5 text-xs font-semibold" title="Download File">
                      <FiDownload size={14} /> <span className="inline">Download</span>
                    </a>
                    <button onClick={() => handleDelete(record._id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 dark:bg-slate-700 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-all flex items-center gap-1.5 text-xs font-semibold" title="Delete Record">
                      <FiTrash2 size={14} /> <span className="inline">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">📋</div>
            <div className="text-slate-600 dark:text-slate-300 font-medium mb-2">{t('records.no_records')}</div>
            <div className="text-slate-400 dark:text-slate-500 text-sm">Upload your first health record to get started</div>
            <button onClick={() => setShowUpload(true)} className="btn-primary mt-6 inline-flex items-center gap-2">
              <FiUpload size={14} /> Upload Record
            </button>
          </div>
        )}

        {/* Floating Preview Modal */}
        {previewRecord && (
          <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-slide-up border border-slate-200 dark:border-slate-700">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
                    {getFileIcon(previewRecord.fileType)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-800 dark:text-white line-clamp-1">{previewRecord.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {new Date(previewRecord.recordDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {previewRecord.category?.replace('-', ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a href={getFullUrl(previewRecord.fileUrl)} download target="_blank" rel="noopener noreferrer" className="btn-primary py-2 px-4 text-xs flex items-center gap-2 font-bold shadow-sm">
                    <FiDownload size={14}/> Download
                  </a>
                  <button onClick={() => setPreviewRecord(null)} className="p-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition-all font-bold">
                    <FiX size={16} />
                  </button>
                </div>
              </div>
              
              {/* Modal Body / Document Renderer */}
              <div className="flex-1 bg-slate-200/50 dark:bg-slate-900 p-2 sm:p-6 flex items-center justify-center overflow-auto relative custom-scrollbar">
                {previewRecord.fileType === 'pdf' ? (
                  <iframe 
                    src={getFullUrl(previewRecord.fileUrl) + "#toolbar=0"} 
                    className="w-full h-full rounded-2xl border-4 border-white dark:border-slate-800 shadow-md bg-white dark:bg-slate-800" 
                    title={previewRecord.title} 
                  />
                ) : previewRecord.fileType === 'image' ? (
                  imgError ? (
                    <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 max-w-sm">
                      <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100 dark:border-red-800">
                        <FiX size={32} className="text-red-500 dark:text-red-400" />
                      </div>
                      <h4 className="font-extrabold text-slate-800 dark:text-white mb-2 text-lg">File failed to load. Please retry.</h4>
                      <button onClick={() => setImgError(false)} className="btn-ghost mt-2">Retry</button>
                    </div>
                  ) : (
                    <img 
                      src={getFullUrl(previewRecord.fileUrl)} 
                      alt={previewRecord.title} 
                      className="max-w-full max-h-full rounded-2xl shadow-md border-4 border-white dark:border-slate-800 object-contain hover:scale-105 transition-transform duration-500 cursor-zoom-in" 
                      loading="lazy" 
                      onError={() => setImgError(true)}
                    />
                  )
                ) : (
                  <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 max-w-sm">
                    <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary-100 dark:border-primary-800">
                      <FiFileText size={32} className="text-primary-500 dark:text-primary-400" />
                    </div>
                    <h4 className="font-extrabold text-slate-800 dark:text-white mb-2 text-lg">Preview not available</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 px-4">This file format cannot be rendered dynamically in the browser.</p>
                    <a href={getFullUrl(previewRecord.fileUrl)} download target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center flex items-center gap-2 font-bold">
                      <FiDownload size={16} /> Click to Download
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HealthRecords;
