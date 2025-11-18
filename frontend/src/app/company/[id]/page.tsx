'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { companyApi, CompanyDetails } from '@/lib/api';
import Link from 'next/link';

export default function CompanyPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const companyId = params?.id as string;

  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviting, setInviting] = useState(false);
  const [inviteToken, setInviteToken] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && companyId) {
      loadCompany();
    }
  }, [user, companyId]);

  const loadCompany = async () => {
    try {
      setLoading(true);
      const data = await companyApi.getDetails(companyId);
      setCompany(data.company);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load company details');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setError('');

    try {
      const data = await companyApi.invite(companyId, inviteEmail, inviteRole);
      setInviteToken(data.invite.token);
      setInviteEmail('');
      setInviteRole('MEMBER');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send invite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (membershipId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) {
      return;
    }

    try {
      await companyApi.removeMember(companyId, membershipId);
      await loadCompany();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const getUserRole = () => {
    if (!company || !user) return null;
    const member = company.members.find(m => m.userId === user.id);
    return member?.role;
  };

  const canInvite = () => {
    const role = getUserRole();
    return role === 'OWNER' || role === 'ADMIN';
  };

  const canRemove = (memberRole: string) => {
    const myRole = getUserRole();
    if (myRole === 'OWNER') return true;
    if (myRole === 'ADMIN' && memberRole === 'MEMBER') return true;
    return false;
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading company...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Company not found</p>
          <Link href="/dashboard" className="mt-4 btn btn-primary inline-block">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="w-12 h-12 rounded-lg object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary-600">
                    {company.name.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
                <p className="text-sm text-gray-600">{company.members.length} members</p>
              </div>
            </div>
            <Link href="/dashboard" className="btn btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Team Members</h2>
          {canInvite() && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn btn-primary"
            >
              + Invite Member
            </button>
          )}
        </div>

        <div className="card">
          <div className="space-y-4">
            {company.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between py-3 border-b last:border-b-0"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900">{member.name}</h3>
                  <p className="text-sm text-gray-500">{member.email}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`badge badge-${member.role.toLowerCase()}`}>
                    {member.role}
                  </span>
                  {canRemove(member.role) && member.userId !== user.id && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Invite Team Member</h3>
            
            {inviteToken ? (
              <div className="space-y-4">
                <div className="rounded-md bg-green-50 p-4">
                  <p className="text-sm text-green-800 font-medium mb-2">✅ Invite created successfully!</p>
                  <p className="text-xs text-green-700">Share this link with the invitee:</p>
                </div>
                <div className="bg-gray-100 p-3 rounded-md">
                  <code className="text-xs break-all select-all">
                    {window.location.origin}/accept-invite?token={inviteToken}
                  </code>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/accept-invite?token=${inviteToken}`);
                      alert('Link copied to clipboard!');
                    }}
                    className="btn btn-secondary flex-1"
                  >
                    📋 Copy Link
                  </button>
                  <button
                    onClick={() => {
                      setShowInviteModal(false);
                      setInviteToken('');
                      loadCompany();
                    }}
                    className="btn btn-primary flex-1"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInvite} className="space-y-4">
                <div>
                  <label htmlFor="inviteEmail" className="block text-sm font-medium text-gray-700">
                    Email Address *
                  </label>
                  <input
                    id="inviteEmail"
                    type="email"
                    required
                    className="input mt-1"
                    placeholder="colleague@example.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="inviteRole" className="block text-sm font-medium text-gray-700">
                    Role
                  </label>
                  <select
                    id="inviteRole"
                    className="input mt-1"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                  >
                    <option value="MEMBER">Member</option>
                    {getUserRole() === 'OWNER' && <option value="ADMIN">Admin</option>}
                    {getUserRole() === 'OWNER' && <option value="OWNER">Owner</option>}
                  </select>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowInviteModal(false);
                      setInviteEmail('');
                      setInviteRole('MEMBER');
                    }}
                    className="btn btn-secondary flex-1"
                    disabled={inviting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary flex-1"
                    disabled={inviting}
                  >
                    {inviting ? 'Inviting...' : 'Send Invite'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
