import { useEffect, useState } from 'react';
import {
  RefreshCw,
  ExternalLink,
  Search,
  Info,
  Clock,
  Briefcase,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, Dropdown, EmptyState, Input } from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const LOCATION_OPTIONS = [
  { label: 'India (All)', value: 'India' },
  { label: 'Bengaluru, India', value: 'Bengaluru' },
  { label: 'Pune, India', value: 'Pune' },
  { label: 'Hyderabad, India', value: 'Hyderabad' },
  { label: 'Delhi NCR, India', value: 'Delhi' },
  { label: 'Mumbai, India', value: 'Mumbai' },
];

export function AdminIndustryPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [careers, setCareers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [history, setHistory] = useState([]);

  // Refresh controls
  const [refreshCareerId, setRefreshCareerId] = useState('');
  const [refreshLocation, setRefreshLocation] = useState('India');
  const [customQuery, setCustomQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Jobs filter
  const [jobSearch, setJobSearch] = useState('');
  const [jobCareerFilter, setJobCareerFilter] = useState('all');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, ovRes, jRes, hRes] = await Promise.all([
        adminService.getCareers(),
        adminService.getIndustryOverview(),
        adminService.getIndustryJobs({ careerId: jobCareerFilter, search: jobSearch }),
        adminService.getIndustryRefreshHistory(),
      ]);
      const careerList = cRes.data.careers || [];
      setCareers(careerList);
      setOverview(ovRes.data);
      setJobs(jRes.data.jobs || []);
      setHistory(hRes.data.history || []);
      if (!refreshCareerId && careerList[0]) setRefreshCareerId(careerList[0]._id);
    } catch (err) {
      setError(err.message || 'Unable to load industry intelligence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [jobCareerFilter]);

  const handleRefresh = async () => {
    if (!refreshCareerId) {
      toast.error('Please select a career first.');
      return;
    }
    setRefreshing(true);
    try {
      const res = await adminService.refreshIndustryData(
        refreshCareerId,
        refreshLocation,
        customQuery
      );
      toast.success(res.message || 'Industry snapshot refreshed.');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'SerpAPI refresh failed.');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load Industry Intelligence"
        description={error}
        action={<Button onClick={loadAll}>Retry</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          Industry Intelligence (SerpAPI)
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Collect, cache, and inspect Google Jobs listings for CS roles in India via backend-only
          SerpAPI requests.
        </p>
      </div>

      {/* Honest Scope Disclaimer */}
      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] flex items-start gap-3 text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#2555E8] shrink-0 mt-0.5" />
        <span>
          {overview?.disclaimer ||
            'Collected job listing data from SerpAPI Google Jobs snapshots. This does not represent the entire Indian job market.'}
        </span>
      </div>

      {/* Refresh Controls */}
      <Card className="p-6 space-y-4 border-[#2555E8]/30">
        <h2 className="text-base font-bold text-[#172554]">Refresh Industry Data</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <Dropdown
              label="Career Role"
              options={careers.map((c) => ({ label: c.title, value: c._id }))}
              value={refreshCareerId}
              onChange={setRefreshCareerId}
            />
          </div>
          <div className="lg:col-span-3">
            <Dropdown
              label="Location"
              options={LOCATION_OPTIONS}
              value={refreshLocation}
              onChange={setRefreshLocation}
            />
          </div>
          <div className="lg:col-span-3">
            <Input
              label="Custom Query (optional)"
              placeholder="e.g. Node.js fresher"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Button
              variant="primary"
              onClick={handleRefresh}
              loading={refreshing}
              className="w-full"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {/* Collected Data Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">
            Collected Listings by Career Role
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Total collected listings: {overview?.totalCollectedListings || 0}
          </p>
          {(overview?.listingsByCareer || []).length === 0 ? (
            <EmptyState
              title="No collected listings yet"
              description="Use Refresh above to fetch Google Jobs listings for a career role."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.listingsByCareer}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="career" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="listings" fill="#2555E8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">
            Detected Skills in Collected Listings
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Structured skill mentions extracted from cached job descriptions
          </p>
          {(overview?.topDetectedSkills || []).length === 0 ? (
            <EmptyState
              title="No extracted skills yet"
              description="Skills are extracted when SerpAPI listings are collected with Groq configured."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.topDetectedSkills}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="skill" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#FFD84D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Collected Listings Browser */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#172554]">
            Recently Collected Listings ({jobs.length})
          </h2>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadAll();
              }}
              className="flex gap-2"
            >
              <Input
                icon={Search}
                placeholder="Search title or company..."
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
              />
              <Button type="submit" variant="secondary" size="sm">
                Filter
              </Button>
            </form>
            <div className="sm:w-52">
              <Dropdown
                options={[
                  { label: 'All Careers', value: 'all' },
                  ...careers.map((c) => ({ label: c.title, value: c._id })),
                ]}
                value={jobCareerFilter}
                onChange={setJobCareerFilter}
              />
            </div>
          </div>
        </div>

        {jobs.length === 0 ? (
          <p className="text-xs text-[#64748B]">No collected job listings match this filter.</p>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {jobs.map((job, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-[#2555E8]" />
                    <span className="font-bold text-[#172554]">{job.title}</span>
                    <Badge variant="blue">{job.careerTitle}</Badge>
                    {job.experience && <Badge variant="neutral">{job.experience}</Badge>}
                  </div>
                  <p className="text-[#64748B]">
                    {job.company} • {job.location}
                    {job.postedAt ? ` • Posted: ${job.postedAt}` : ''}
                    {job.snapshotFetchedAt
                      ? ` • Retrieved: ${new Date(job.snapshotFetchedAt).toLocaleDateString()}`
                      : ''}
                  </p>
                </div>
                {job.jobLink && (
                  <a
                    href={job.jobLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#2555E8] hover:underline shrink-0"
                  >
                    Original Source <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Search Refresh History */}
      <Card className="p-6 space-y-3">
        <h2 className="text-base font-bold text-[#172554]">Search Refresh History</h2>
        {history.length === 0 ? (
          <p className="text-xs text-[#64748B]">No refresh history recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div
                key={h._id}
                className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#2555E8]" />
                  <span className="font-bold text-[#172554]">
                    {h.careerId?.title || h.searchQuery}
                  </span>
                  <span className="text-[#64748B]">
                    ({h.location}) • {h.totalListings} listings
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={h.refreshStatus === 'success' ? 'success' : 'yellow'}>
                    {h.refreshStatus}
                  </Badge>
                  <span className="text-[#64748B]">
                    {new Date(h.fetchedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
