import React, { useState, useEffect, useCallback } from 'react';
import { Check, X, Inbox } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/blogHelpers';
import Badge from '../../components/Badge';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import ErrorMessage from '../../components/ErrorMessage';

const STATUS_TABS = ['pending', 'approved', 'rejected'];

export default function AdminWriterRequestsTab() {
  const toast = useToast();
  const [status, setStatus] = useState('pending');
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);

  const loadRequests = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await adminApi.getWriterRequests({ status, page, limit: 10 }, signal);
        setRequests(res?.data?.requests || []);
        setMeta(res?.meta || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
      } finally {
        setLoading(false);
      }
    },
    [status, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadRequests(controller.signal);
    return () => controller.abort();
  }, [loadRequests]);

  const handleDecision = async (userId, decision) => {
    setReviewingId(userId);
    try {
      await adminApi.reviewWriterRequest(userId, decision);
      toast.success(`Writer request ${decision}!`);
      loadRequests();
    } catch (err) {
      toast.error(err.message || 'Failed to review request.');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl capitalize transition-colors ${
              status === s
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading && <TableSkeleton rows={4} cols={4} />}

      {!loading && error && (
        <ErrorMessage
          message={error.message}
          status={error.status}
          onRetry={() => loadRequests()}
        />
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            No {status} writer requests
          </p>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <>
          <div className="space-y-3">
            {requests.map((applicant) => (
              <div
                key={applicant._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{applicant.name}</span>
                    <span className="text-xs text-slate-500">{applicant.email}</span>
                    <Badge variant={applicant.writerRequest?.status} />
                  </div>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    "{applicant.writerRequest?.reason}"
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Requested {formatDate(applicant.writerRequest?.requestedAt)}
                    {applicant.writerRequest?.reviewedAt &&
                      ` • Reviewed ${formatDate(applicant.writerRequest.reviewedAt)}`}
                  </p>
                </div>

                {status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={reviewingId === applicant._id}
                      onClick={() => handleDecision(applicant._id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={reviewingId === applicant._id}
                      onClick={() => handleDecision(applicant._id, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </>
      )}
    </div>
  );
}
