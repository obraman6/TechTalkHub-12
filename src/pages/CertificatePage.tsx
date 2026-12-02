import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Search, ShieldAlert } from 'lucide-react';
import { CertificateRenderer, type CertificateDisplayData } from '../components/CertificateRenderer';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface VerifyCertificateData extends CertificateDisplayData {
  can_download?: boolean;
}

export function CertificatePage() {
  const { certificateId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [cert, setCert] = useState<VerifyCertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!certificateId || authLoading) return;
    setLoading(true);
    setError(null);
    apiFetch<{ status: string; certificate?: VerifyCertificateData; message?: string }>(
      `/api/verify/${encodeURIComponent(certificateId)}`
    )
      .then((res) => {
        if (res.certificate) {
          setCert(res.certificate);
          document.title = `${res.certificate.student_name} — ${res.certificate.certificate_id} | TechTalkHub`;
        } else {
          setError(res.message || 'Certificate record could not be found.');
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Certificate record could not be found.');
      })
      .finally(() => setLoading(false));
  }, [certificateId, authLoading, user?.id]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
        <Link
          to="/verify"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          <Search className="w-4 h-4" />
          Verify Another Certificate
        </Link>
      </div>

      {loading || authLoading ? (
        <div className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse" />
      ) : cert && cert.can_download ? (
        <CertificateRenderer certificate={cert} />
      ) : cert ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Certificate Download Restricted
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Only the certificate holder or an authorized administrator can view and download the
            official certificate file. Public visitors can verify credential details on the
            verification page.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              to={`/verify/${encodeURIComponent(cert.certificate_id)}`}
              className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              View Verification Details
            </Link>
            {!user && (
              <Link
                to={`/login?redirect=${encodeURIComponent(`/certificate/${cert.certificate_id}`)}`}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg"
              >
                Sign In to Download
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Certificate Not Found
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {error || 'No credential matching this identifier exists in the TechTalkHub registry.'}
          </p>
          <Link
            to="/verify"
            className="inline-block px-4 py-2 bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            Go to Verification Lookup
          </Link>
        </div>
      )}
    </div>
  );
}
