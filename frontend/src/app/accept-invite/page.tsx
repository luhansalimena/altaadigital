'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api';
import Link from 'next/link';

export default function AcceptInvitePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token');

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteInfo, setInviteInfo] = useState<any>(null);

  useEffect(() => {
    if (!token) {
      setError('No invite token provided');
    }
  }, [token]);

  const handleAccept = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      setError('No invite token provided');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // If user is logged in, just accept the invite
      // If not logged in, need to provide name and password
      if (user) {
        const data = await authApi.acceptInvite(token);
        alert('Invite accepted successfully!');
        router.push('/dashboard');
      } else {
        if (!name || !password) {
          setError('Name and password are required');
          setLoading(false);
          return;
        }
        const data = await authApi.acceptInvite(token, name, password);
        alert('Account created and invite accepted!');
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to accept invite');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">Invalid Invite</h2>
            <p className="mt-2 text-sm text-gray-600">No invite token provided</p>
            <Link href="/login" className="mt-4 btn btn-primary inline-block">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Accept Invite
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            You&apos;ve been invited to join a company
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleAccept}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {user ? (
            <div className="rounded-md bg-blue-50 p-4">
              <p className="text-sm text-blue-800">
                You are logged in as <strong>{user.email}</strong>
              </p>
              <p className="text-xs text-blue-700 mt-2">
                Click accept to join the company with this account
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                You don&apos;t have an account yet. Create one to accept the invite:
              </p>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Your Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="input mt-1"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  className="input mt-1"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <Link href="/login" className="btn btn-secondary flex-1 text-center">
              {user ? 'Cancel' : 'Already have an account? Login'}
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex-1"
            >
              {loading ? 'Accepting...' : 'Accept Invite'}
            </button>
          </div>
        </form>

        <div className="text-center">
          <p className="text-xs text-gray-500">
            Token: <code className="bg-gray-100 px-2 py-1 rounded">{token.substring(0, 20)}...</code>
          </p>
        </div>
      </div>
    </div>
  );
}
