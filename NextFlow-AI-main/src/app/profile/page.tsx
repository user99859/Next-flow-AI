'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser, useClerk, PricingTable } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
  ArrowLeft,
  User,
  Mail,
  Calendar,
  Gem,
  Sparkles,
  Trash2,
  Clock,
  Save,
  ShieldAlert,
  Loader2,
  FileText,
  Workflow,
  Settings,
  Shield,
  Activity,
  LogOut
} from 'lucide-react';
import { useTheme } from 'next-themes';
import useUserStore from '@/store/userStore';
import { getdashboarddata } from '@/services/aitools';
import { fetchAllWorkflows } from '@/services/workflow';
import type { Creation } from '@/types';
import type { WorkflowCard } from '@/types/workflow';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { theme: nextTheme, setTheme, resolvedTheme } = useTheme();
  const currentTheme = resolvedTheme ?? nextTheme ?? "dark";

  // Global user store status
  const { isPremium, freeUsageCount } = useUserStore();

  // Profile Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Statistics State
  const [creations, setCreations] = useState<Creation[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowCard[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // Danger Zone Deletion Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Initialize input fields with user values once loaded
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
    }
  }, [user]);

  // Load creations and workflows from current endpoints
  useEffect(() => {
    if (!user) return;

    const loadWorkspaceData = async () => {
      setStatsLoading(true);
      try {
        await getdashboarddata(setCreations, () => {});
        const workflowData = await fetchAllWorkflows();
        setWorkflows(workflowData);
      } catch (err) {
        console.error('Failed to load profile statistics:', err);
        toast.error('Could not load some statistics.');
      } finally {
        setStatsLoading(false);
      }
    };

    void loadWorkspaceData();
  }, [user]);

  if (!isLoaded || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-primarybg">
        <span className="w-10 h-10 rounded-full border-4 border-secondary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Calculate metrics
  const totalImages = creations.filter((c) => c.type === 'image').length;
  const totalArticles = creations.filter((c) => c.type === 'article').length;
  const totalTitles = creations.filter((c) => c.type === 'blog-titles').length;
  const totalResumeReviews = creations.filter((c) => c.type === 'review-resume').length;
  const workflowsCreated = workflows.length;
  const workflowExecutions = workflows.reduce((sum, wf) => sum + (wf.runCount || 0), 0);
  const totalUsage = creations.length + workflowExecutions;

  // Format account created date
  const formattedJoinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      await user.update({
        firstName,
        lastName,
      });
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmInput.trim().toUpperCase() !== 'DELETE') {
      toast.error('Please type DELETE to confirm.');
      return;
    }

    setDeletingAccount(true);
    try {
      await user.delete();
      toast.success('Your account has been successfully deleted.');
      router.push('/');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to delete account.');
    } finally {
      setDeletingAccount(false);
      setDeleteModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-primarybg text-slate2 transition-colors duration-300 ">
      
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-500/10 dark:bg-blue-600/10 blur-[100px]" />
        <div className="absolute top-[30%] right-[5%] w-[450px] h-[450px] rounded-full bg-purple-500/10 dark:bg-purple-600/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-30 backdrop-blur-md bg-primary/30 border-b border-slateb transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-sans font-extrabold text-2xl tracking-tight bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              NextFlow AI
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(currentTheme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full cursor-pointer bg-slate8 hover:scale-105 active:scale-95 transition"
              aria-label="Toggle theme"
            >
              {currentTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400 " /> : <Moon className="w-4 h-4 text-slate-900" />}
            </button>
            <Link
              href="/ai"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-full shadow-md transition hover:scale-[1.02]"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28">
        
        {/* Navigation back helper */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate4 hover:text-slate2 transition font-medium group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to Home
          </Link>
        </div>

        {/* Page Title */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-sans font-extrabold text-slate1 tracking-tight">
            Account Profile
          </h1>
          <p className="text-sm text-slate4 mt-1">
            Manage your personal settings, view usage statistics, check active plans, or configure billing.
          </p>
        </div>

        {/* Profile Details Grid */}
        <div className="grid lg:grid-cols-12 gap-8 mb-12 items-start">
          
          {/* Left Column: Personal Information & Settings */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* SECTION 1: Personal Information */}
            <div className="p-6 bg-primary rounded-2xl border border-slateb shadow-sm transition">
              <div className="flex items-center gap-3 border-b border-slateb pb-4 mb-5">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                  <User className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate2 font-sans">
                  Personal Information
                </h2>
              </div>

              <div className="flex flex-col items-center py-4 mb-6 border border-slateb/60 rounded-xl bg-slate95/40">
                <img
                  src={user.imageUrl}
                  alt="Profile Avatar"
                  className="w-20 h-20 rounded-full border border-slateb shadow-sm mb-3"
                />
                <h3 className="text-lg font-bold text-slate1 leading-snug">{user.fullName}</h3>
                <p className="text-xs text-slate4 flex items-center gap-1.5 mt-1">
                  <Mail className="w-3 h-3" /> {user.primaryEmailAddress?.emailAddress}
                </p>
                <div className="flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate9 text-slate3">
                  {isPremium ? (
                    <span className="flex items-center gap-1 text-amber-500">
                      <Gem className="w-3.5 h-3.5 fill-amber-500 animate-pulse" /> Premium Account
                    </span>
                  ) : (
                    <span className="text-slate4">Free Plan ({Math.max(0, 10 - freeUsageCount)} Left)</span>
                  )}
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-slateb/50">
                  <span className="text-slate4 font-medium">Subscription status</span>
                  <span className={`font-bold ${isPremium ? 'text-green-500' : 'text-slate3'}`}>
                    {isPremium ? 'Active' : 'Basic Tier'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate4 font-medium flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate5" /> Joined on
                  </span>
                  <span className="text-slate2 font-semibold">
                    {formattedJoinedDate}
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 2: Edit Profile Settings */}
            <div className="p-6 bg-primary rounded-2xl border border-slateb shadow-sm transition">
              <div className="flex items-center gap-3 border-b border-slateb pb-4 mb-5">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                  <Settings className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate2 font-sans">
                  Edit Profile Settings
                </h2>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate4 mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-primary border border-slateb rounded-xl px-4 py-2.5 text-sm text-slate2 placeholder:text-slate5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                    placeholder="Enter first name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate4 mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-primary border border-slateb rounded-xl px-4 py-2.5 text-sm text-slate2 placeholder:text-slate5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                    placeholder="Enter last name"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="w-full inline-flex justify-center items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-500/50 shadow-md hover:shadow transition disabled:cursor-not-allowed cursor-pointer"
                >
                  {updatingProfile ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Changes
                </button>
              </form>
            </div>

          </div>

          {/* Right Column: Statistics & Danger Zone */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* SECTION 3: Usage & Workspace Statistics */}
            <div className="p-6 bg-primary rounded-2xl border border-slateb shadow-sm transition">
              <div className="flex items-center gap-3 border-b border-slateb pb-4 mb-5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <Activity className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate2 font-sans">
                  Usage & Workspace Statistics
                </h2>
              </div>

              {statsLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                  <p className="text-xs text-slate4 mt-2 font-medium">Aggregating workspace statistics...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Total Usage Callout Card */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/5 to-indigo-500/5 border border-blue-500/10 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-semibold text-slate4 uppercase tracking-wider">Total Combined Usage</p>
                      <h4 className="text-3xl font-extrabold text-slate2 mt-1">{totalUsage} actions</h4>
                    </div>
                    <div className="size-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex justify-center items-center shadow-lg shadow-blue-500/15">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    
                    {/* Images Created */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Images Generated</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{totalImages}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-sm font-semibold">
                        AI Tool
                      </div>
                    </div>

                    {/* Articles Written */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Articles Written</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{totalArticles}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-sm font-semibold">
                        AI Tool
                      </div>
                    </div>

                    {/* Titles Generated */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Titles Generated</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{totalTitles}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-sm font-semibold">
                        AI Tool
                      </div>
                    </div>

                    {/* Resume Reviews */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Resume Reviews</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{totalResumeReviews}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-sm font-semibold">
                        AI Tool
                      </div>
                    </div>

                    {/* Workflows Created */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Workflows Created</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{workflowsCreated}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500 text-sm font-semibold">
                        Pipeline
                      </div>
                    </div>

                    {/* Workflow Executions */}
                    <div className="p-4 rounded-xl border border-slateb bg-slate95/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate4 font-medium uppercase tracking-wider block">Workflow Runs</span>
                        <span className="text-xl font-bold text-slate2 mt-1 block">{workflowExecutions}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500 text-sm font-semibold">
                        Runs
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>

            {/* SECTION 5: Danger Zone (Delete Account) */}
            <div className="p-6 bg-primary rounded-2xl border border-red-500/20 shadow-sm transition">
              <div className="flex items-center gap-3 border-b border-red-500/15 pb-4 mb-5">
                <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-red-500 font-sans">
                  Danger Zone
                </h2>
              </div>

              <div className="p-4 rounded-xl mb-5">
                <p className="text-sm text-slate4 font-medium">
                  Deleting your account will permanently wipe out your profile, active plans, creations, workflows, and logs from our database. This action is final and cannot be undone.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setDeleteModalOpen(true)}
                  className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 shadow-md transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
                <button
                  onClick={() => signOut({ redirectUrl: '/' })}
                  className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate3 hover:text-slate2 bg-slate8 dark:bg-slate-800 dark:hover:bg-slate-700 shadow-md hover:shadow transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* SECTION 4: Billing & Subscriptions */}
        <section className="mb-12">
          <div className="flex items-center gap-3 border-b border-slateb pb-4 mb-8">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <Shield className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate2 font-sans">
              Subscription Plans
            </h2>
          </div>

          <div className="max-w-4xl mx-auto shadow-md rounded-3xl relative overflow-hidden bg-primary p-4 border border-slateb">
            <PricingTable for="user" />
          </div>
        </section>

      </main>

      {/* Confirmation Dialog Modal */}
      <AnimatePresence>
        {deleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate95/80 dark:bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full p-6 bg-primary rounded-3xl border border-red-500/25 shadow-xl text-left"
            >
              <div className="flex gap-3 mb-4 items-center">
                <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-extrabold text-slate1 font-sans">Confirm Account Deletion</h3>
              </div>

              <p className="text-sm text-slate4 leading-relaxed mb-6">
                Are you absolutely sure? To confirm account deletion, please type <strong className="text-red-500 select-all">DELETE</strong> in the box below.
              </p>

              <div className="space-y-4">
                <input
                  type="text"
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  className="w-full bg-primary border border-slateb rounded-xl px-4 py-2.5 text-sm text-slate2 placeholder:text-slate5 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all duration-200"
                  placeholder="Type DELETE to confirm"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setDeleteModalOpen(false);
                      setConfirmInput('');
                    }}
                    className="flex-1 rounded-xl border border-slateb py-2.5 text-sm font-semibold text-slate3 hover:bg-slate9 hover:text-slate2 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={confirmInput.trim().toUpperCase() !== 'DELETE' || deletingAccount}
                    className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-red-500/50 transition disabled:cursor-not-allowed cursor-pointer"
                  >
                    {deletingAccount && <Loader2 className="w-4 h-4 animate-spin" />}
                    Delete Account
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-12 border-t border-slateb bg-primary/50 transition duration-300">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              NextFlow AI
            </span>
            <p className="text-xs text-slate4 mt-2">© {new Date().getFullYear()} NextFlow AI. All rights reserved.</p>
          </div>

          <div className="flex gap-6 text-xs text-slate4">
            <Link href="/" className="hover:text-blue-500 transition">Privacy Policy</Link>
            <Link href="/" className="hover:text-blue-500 transition">Terms of Service</Link>
            <Link href="/" className="hover:text-blue-500 transition">Support</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
