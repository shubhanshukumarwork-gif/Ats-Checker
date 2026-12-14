import React, { useState } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';

const Settings: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileStatus, setProfileStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [planStatus, setPlanStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingProfile(true);
      setProfileStatus(null);
      await updateProfile({ name, email });
      setProfileStatus({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileStatus({ type: 'error', text: (err as Error).message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleTogglePlan = async () => {
    const nextPlan = user?.plan === 'free' ? 'pro' : 'free';
    try {
      setIsSavingPlan(true);
      setPlanStatus(null);
      await updateProfile({ plan: nextPlan });
      setPlanStatus({
        type: 'success',
        text: `Switched to the ${nextPlan.toUpperCase()} plan.`,
      });
    } catch (err) {
      setPlanStatus({ type: 'error', text: (err as Error).message });
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordStatus({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      setIsSavingPassword(true);
      setPasswordStatus(null);
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setPasswordStatus({ type: 'error', text: (err as Error).message });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

        {/* Profile Settings */}
        <Card className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
          {profileStatus && (
            <div
              role="status"
              className={`mb-4 p-3 rounded-lg text-sm border ${
                profileStatus.type === 'success'
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {profileStatus.text}
            </div>
          )}
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <Button type="submit" isLoading={isSavingProfile}>
              Save Changes
            </Button>
          </form>
        </Card>

        {/* Subscription */}
        <Card className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Subscription</h2>
          {planStatus && (
            <div
              role="status"
              className={`mb-4 p-3 rounded-lg text-sm border ${
                planStatus.type === 'success'
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {planStatus.text}
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-medium text-gray-900 capitalize">
                Current Plan: {user?.plan}
              </p>
              <p className="text-sm text-gray-600">
                {user?.plan === 'free'
                  ? 'Upgrade to Pro for unlimited history and analytics'
                  : 'Enjoying unlimited ATS analyses and trend analytics'}
              </p>
            </div>
            <Button variant="outline" isLoading={isSavingPlan} onClick={handleTogglePlan}>
              {user?.plan === 'free' ? 'Upgrade to Pro' : 'Switch to Free'}
            </Button>
          </div>
        </Card>

        {/* Password */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>
          {passwordStatus && (
            <div
              role="status"
              className={`mb-4 p-3 rounded-lg text-sm border ${
                passwordStatus.type === 'success'
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {passwordStatus.text}
            </div>
          )}
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label
                htmlFor="current-password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <Button type="submit" isLoading={isSavingPassword}>
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
