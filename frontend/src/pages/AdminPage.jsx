import Papa from 'papaparse';
import { useEffect, useState } from 'react';
import { RefreshCcw, Upload, WandSparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingState from '../components/LoadingState';
import Panel from '../components/Panel';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const emptyProject = {
  name: '',
  type: 'Metro/Rail',
  status: 'Planned',
  city: 'Mohali',
  budget: '',
  estimatedCompletion: '',
  impactLevel: 'High',
  description: '',
  sourceName: 'Manual Upload',
  sourceUrl: '',
};

export default function AdminPage() {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState(emptyProject);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewHeaders, setPreviewHeaders] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [busyAction, setBusyAction] = useState('');

  async function loadAdmin() {
    setLoading(true);
    const [overviewResponse, projectResponse] = await Promise.all([
      apiFetch('/api/admin/overview', { token }),
      apiFetch('/api/infrastructure/projects', { token }),
    ]);
    setOverview(overviewResponse);
    setProjects(projectResponse);
    setLoading(false);
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAdmin().catch((error) => {
        toast.error(error.message);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [token, user?.role]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
    if (!file) {
      setPreviewHeaders([]);
      setPreviewRows([]);
      return;
    }
    Papa.parse(file, {
      header: true,
      preview: 3,
      complete: (result) => {
        setPreviewHeaders(result.meta.fields || []);
        setPreviewRows(result.data || []);
      },
    });
  }

  async function uploadCsv(event) {
    event.preventDefault();
    if (!selectedFile) {
      toast.error('Choose a CSV file first.');
      return;
    }
    setBusyAction('upload');
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      const response = await apiFetch('/api/admin/imports/zones', {
        method: 'POST',
        token,
        body: formData,
        isFormData: true,
      });
      toast.success(`Imported ${response.rowsProcessed} rows`);
      setSelectedFile(null);
      setPreviewHeaders([]);
      setPreviewRows([]);
      await loadAdmin();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyAction('');
    }
  }

  async function triggerAction(endpoint, successMessage) {
    setBusyAction(endpoint);
    try {
      const response = await apiFetch(endpoint, { method: 'POST', token });
      toast.success(response.message || successMessage);
      await loadAdmin();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyAction('');
    }
  }

  async function saveProject(event) {
    event.preventDefault();
    setBusyAction('project');
    try {
      const path = editingProjectId ? `/api/admin/projects/${editingProjectId}` : '/api/admin/projects';
      const method = editingProjectId ? 'PUT' : 'POST';
      await apiFetch(path, {
        method,
        token,
        body: projectForm,
      });
      toast.success(editingProjectId ? 'Project updated' : 'Project added');
      setProjectForm(emptyProject);
      setEditingProjectId(null);
      await loadAdmin();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyAction('');
    }
  }

  function loadProject(project) {
    setEditingProjectId(project.id);
    setProjectForm({
      name: project.name,
      type: project.type,
      status: project.status,
      city: project.city,
      budget: project.budget || '',
      estimatedCompletion: project.estimatedCompletion || '',
      impactLevel: project.impactLevel || 'High',
      description: project.description || '',
      sourceName: project.sourceName || 'Manual Upload',
      sourceUrl: project.sourceUrl || '',
    });
  }

  if (loading) {
    return <LoadingState label="Loading admin control center" />;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <Panel>
        <p className="eyebrow">Access control</p>
        <h2 className="mt-2 text-2xl font-bold">Admin access required</h2>
        <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
          This surface manages uploads, retraining, and infrastructure projects. Sign in with the admin demo account to use it.
        </p>
      </Panel>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-4">
        <Panel className="p-5">
          <p className="eyebrow">Zones</p>
          <p className="mt-3 text-3xl font-bold">{overview.zoneCount}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Tracked market zones</p>
        </Panel>
        <Panel className="p-5">
          <p className="eyebrow">Projects</p>
          <p className="mt-3 text-3xl font-bold">{overview.projectCount}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Infrastructure drivers</p>
        </Panel>
        <Panel className="p-5">
          <p className="eyebrow">Uploads</p>
          <p className="mt-3 text-3xl font-bold">{overview.uploadCount}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">CSV ingestion history</p>
        </Panel>
        <Panel className="p-5">
          <p className="eyebrow">Jobs</p>
          <p className="mt-3 text-3xl font-bold">{overview.jobCount}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Scheduled and manual runs</p>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <Panel>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Operations</p>
                <h2 className="mt-2 text-2xl font-bold">Schedulers and retraining</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(14,138,123,0.1)] text-[var(--accent-teal)]">
                <WandSparkles size={18} />
              </div>
            </div>
            <div className="grid gap-3">
              <button type="button" className="button-primary" onClick={() => triggerAction('/api/admin/etl/run', 'Daily ETL started')} disabled={busyAction === '/api/admin/etl/run'}>
                <RefreshCcw size={16} />
                {busyAction === '/api/admin/etl/run' ? 'Running ETL...' : 'Run daily ETL'}
              </button>
              <button type="button" className="button-secondary" onClick={() => triggerAction('/api/admin/ml/retrain', 'Model retraining started')} disabled={busyAction === '/api/admin/ml/retrain'}>
                <WandSparkles size={16} />
                {busyAction === '/api/admin/ml/retrain' ? 'Retraining...' : 'Trigger retraining'}
              </button>
              <button type="button" className="button-secondary" onClick={() => triggerAction('/api/admin/cache/refresh', 'Dashboard cache refreshed')} disabled={busyAction === '/api/admin/cache/refresh'}>
                <RefreshCcw size={16} />
                {busyAction === '/api/admin/cache/refresh' ? 'Refreshing...' : 'Refresh dashboard cache'}
              </button>
            </div>
          </Panel>

          <Panel>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">CSV import</p>
                <h2 className="mt-2 text-2xl font-bold">Upload zone market data</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(203,107,57,0.1)] text-[var(--accent-rust)]">
                <Upload size={18} />
              </div>
            </div>
            <form className="space-y-4" onSubmit={uploadCsv}>
              <input className="field" type="file" accept=".csv" onChange={handleFileChange} />
              <button type="submit" className="button-primary w-full" disabled={busyAction === 'upload'}>
                {busyAction === 'upload' ? 'Uploading...' : 'Import CSV'}
              </button>
            </form>
            {previewHeaders.length ? (
              <div className="mt-5 rounded-[24px] border border-[var(--line)] bg-white/55 p-4">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">Preview headers</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {previewHeaders.map((header) => (
                    <span key={header} className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs font-semibold">
                      {header}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </Panel>
        </div>

        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Project manager</p>
              <h2 className="mt-2 text-2xl font-bold">{editingProjectId ? 'Edit infrastructure project' : 'Add infrastructure project'}</h2>
            </div>
            {editingProjectId ? (
              <button type="button" className="button-secondary" onClick={() => { setEditingProjectId(null); setProjectForm(emptyProject); }}>
                Reset form
              </button>
            ) : null}
          </div>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={saveProject}>
            <input className="field md:col-span-2" placeholder="Project name" value={projectForm.name} onChange={(event) => setProjectForm((current) => ({ ...current, name: event.target.value }))} />
            <input className="field" placeholder="Type" value={projectForm.type} onChange={(event) => setProjectForm((current) => ({ ...current, type: event.target.value }))} />
            <input className="field" placeholder="City" value={projectForm.city} onChange={(event) => setProjectForm((current) => ({ ...current, city: event.target.value }))} />
            <input className="field" placeholder="Status" value={projectForm.status} onChange={(event) => setProjectForm((current) => ({ ...current, status: event.target.value }))} />
            <input className="field" placeholder="Impact level" value={projectForm.impactLevel} onChange={(event) => setProjectForm((current) => ({ ...current, impactLevel: event.target.value }))} />
            <input className="field" placeholder="Budget" value={projectForm.budget} onChange={(event) => setProjectForm((current) => ({ ...current, budget: event.target.value }))} />
            <input className="field" placeholder="Estimated completion" value={projectForm.estimatedCompletion} onChange={(event) => setProjectForm((current) => ({ ...current, estimatedCompletion: event.target.value }))} />
            <input className="field" placeholder="Source name" value={projectForm.sourceName} onChange={(event) => setProjectForm((current) => ({ ...current, sourceName: event.target.value }))} />
            <input className="field" placeholder="Source URL" value={projectForm.sourceUrl} onChange={(event) => setProjectForm((current) => ({ ...current, sourceUrl: event.target.value }))} />
            <textarea className="field-textarea md:col-span-2" placeholder="Project description" value={projectForm.description} onChange={(event) => setProjectForm((current) => ({ ...current, description: event.target.value }))} />
            <button type="submit" className="button-primary md:col-span-2" disabled={busyAction === 'project'}>
              {busyAction === 'project' ? 'Saving...' : editingProjectId ? 'Update project' : 'Create project'}
            </button>
          </form>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Recent jobs</p>
              <h3 className="mt-2 text-xl font-bold">Execution log</h3>
            </div>
          </div>
          <div className="space-y-3">
            {overview.recentJobs.map((job) => (
              <div key={job.id} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{job.jobName}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{job.startedAt ? new Date(job.startedAt).toLocaleString() : '--'}</p>
                  </div>
                  <span className={`status-pill ${job.status === 'SUCCESS' ? 'status-stable' : job.status === 'FAILED' ? 'status-risky' : 'status-warm'}`}>
                    {job.status}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)]">{job.details}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Infrastructure projects</p>
              <h3 className="mt-2 text-xl font-bold">Click a project to edit</h3>
            </div>
          </div>
          <div className="grid gap-3">
            {projects.map((project) => (
              <button
                key={`${project.city}-${project.name}`}
                type="button"
                className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4 text-left"
                onClick={() => loadProject(project)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{project.name}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{project.city} • {project.type}</p>
                  </div>
                  <span className="status-pill status-stable">{project.impactLevel}</span>
                </div>
                <p className="mt-3 text-sm leading-6">{project.description}</p>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
