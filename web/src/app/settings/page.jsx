"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  User,
  Shield,
  Bell,
  Lock,
  Globe,
  Save,
  CheckCircle2,
  Building2,
  GraduationCap,
  Mail,
  Phone,
  Camera,
  Eye,
  EyeOff,
} from "lucide-react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { authService, apiRequest, uploadService } from "@/services/apiClient";

const tabs = [
  { id: "profile", label: "Profile Info", icon: User },
  { id: "security", label: "Account & Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy", icon: Globe },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [profileIcon, setProfileIcon] = useState("");
  const resumeInput = useRef(null);
  const avatarInput = useRef(null);

  // Profile Form state
  const [profile, setProfile] = useState({
    name: "",
    headline: "",
    college: "",
    department: "",
    gradYear: "",
    email: "",
    phone: "",
    bio: "",
    github: "",
    linkedin: "",
    resumeUrl: "",
  });

  useEffect(() => {
    let isMounted = true;
    authService.getCurrentUser().then((user) => {
      if (isMounted && user) {
        setProfileIcon(user.profileIcon || user.avatarUrl || "");
        setProfile((prev) => ({
          ...prev,
          name: user.name || "",
          email: user.email || "",
          college: user.college || user.collegeProfile?.collegeName || "",
          department: user.branch || user.course || "",
          gradYear: user.graduationYear ? user.graduationYear.toString() : "",
          headline: user.headline || "",
          phone: user.phone || "",
          bio: user.bio || "",
          github: user.github || "",
          linkedin: user.linkedin || "",
          resumeUrl: user.resumeUrl || "",
          profileIcon: user.profileIcon || user.avatarUrl || "",
        }));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarMessage("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMessage("The profile photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setAvatarBusy(true);
    setAvatarMessage("Uploading profile photo…");
    try {
      const response = await uploadService.uploadAvatar(file);
      const avatarUrl = response?.data?.profileIcon || response?.data?.url;
      if (!response?.success || !avatarUrl) throw new Error(response?.message || "Profile photo upload failed.");
      setProfileIcon(avatarUrl);
      setAvatarMessage("Profile photo updated.");
    } catch (error) {
      setAvatarMessage(error.message || "Profile photo upload failed. Please try again.");
    } finally {
      setAvatarBusy(false);
      event.target.value = "";
    }
  };

  // Security Form state
  const [passwords, setPasswords] = useState({
    current: "",
    newPass: "",
    confirmPass: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  // Notification toggles
  const [notifs, setNotifs] = useState({
    applicationUpdates: true,
    recruiterMessages: true,
    weeklyInternshipsDigest: true,
    marketingEmails: false,
  });

  // Privacy toggles
  const [privacy, setPrivacy] = useState({
    publicProfile: true,
    showScoresToRecruiters: true,
    allowDirectMessages: true,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    setSaveError("");
    try {
      const response = await apiRequest("/auth/me", "PUT", profile);
      if (!response?.success) throw new Error(response?.message || "Profile update failed.");
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      setSaveError(error.message || "Profile update failed. Please try again.");
    }
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
      setResumeMessage("Choose a PDF, DOC, or DOCX file.");
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setResumeMessage("The resume must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }
    setResumeBusy(true);
    setResumeMessage("");
    try {
      const response = await uploadService.uploadResume(file);
      if (!response?.success || !response.data?.resumeUrl) throw new Error(response?.message || "Resume upload failed.");
      setProfile((current) => ({ ...current, resumeUrl: response.data.resumeUrl }));
      setResumeMessage("Resume uploaded successfully.");
    } catch (error) {
      setResumeMessage(error.message || "Resume upload failed. Please try again.");
    } finally {
      setResumeBusy(false);
      event.target.value = "";
    }
  };

  const handleResumeDownload = async () => {
    setResumeDownloading(true);
    try {
      const blob = await uploadService.downloadResume(profile.resumeUrl);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = "resume";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setResumeMessage("Resume download started.");
    } catch (error) {
      setResumeMessage(error.message || "Resume download failed. Please try again.");
    } finally {
      setResumeDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F9] flex">
      <DashboardSidebar />

      <div className="flex-1 md:ml-[220px] ml-0 flex flex-col min-h-screen relative">
        <DashboardHeader
          title="Account Settings"
          subtitle="Manage your student profile preferences, security, and notification alerts"
        />

        <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full">
          {/* Settings Tabs Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-200">
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shrink-0 transition-all cursor-pointer ${
                    active
                      ? "bg-[#4B9C93] text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Success Banner */}
          {saved && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2.5 text-xs sm:text-sm font-semibold shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Settings updated successfully!</span>
            </div>
          )}

          {/* Tab 1: Profile Info */}
          {activeTab === "profile" && (
            <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
              {saveError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{saveError}</p>}
              {saved && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Profile settings saved.</p>}
              <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                <div className="relative">
                  <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Choose profile photo" onChange={handleAvatarUpload} />
                  {profileIcon ? (
                    <img src={profileIcon} alt="Profile photo" className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#4B9C93] text-white flex items-center justify-center text-xl font-bold">
                      {(profile.name || "B").trim().charAt(0).toUpperCase()}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => avatarInput.current?.click()}
                    className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white border border-gray-200 shadow-2xs hover:bg-gray-50 text-gray-600 cursor-pointer"
                    title={avatarBusy ? "Uploading photo" : "Change Photo"}
                    aria-label="Change profile photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">{profile.name}</h3>
                  <p className="text-xs text-gray-400">{profile.college}</p>
                </div>
              </div>
              {avatarMessage && <p className="-mt-5 text-sm text-gray-600" role="status">{avatarMessage}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    value={profile.headline}
                    onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    College / University
                  </label>
                  <input
                    type="text"
                    value={profile.college}
                    onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Department & Degree
                  </label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
              </div>

              <section className="rounded-xl border border-gray-200 p-4" aria-labelledby="settings-resume-title">
                <h3 id="settings-resume-title" className="font-semibold text-gray-900">Resume</h3>
                <p className="mt-1 text-sm text-gray-600">{profile.resumeUrl ? "A resume is uploaded." : "No resume uploaded."}</p>
                <input ref={resumeInput} type="file" accept="application/pdf,.pdf,application/msword,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx" className="hidden" onChange={handleResumeUpload} />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" disabled={resumeBusy} onClick={() => resumeInput.current?.click()} className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50">{resumeBusy ? "Uploading…" : profile.resumeUrl ? "Replace resume" : "Upload resume"}</button>
                  {profile.resumeUrl && <button type="button" disabled={resumeDownloading} onClick={handleResumeDownload} className="rounded-lg bg-[#4B9C93] px-3 py-2 text-sm text-white disabled:opacity-50">{resumeDownloading ? "Downloading…" : "Download resume"}</button>}
                </div>
                {resumeMessage && <p className="mt-2 text-sm text-gray-600" role="status">{resumeMessage}</p>}
              </section>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Bio & Career Statement
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={profile.github}
                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profile.linkedin}
                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#4B9C93]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4B9C93] hover:bg-[#3d867e] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          )}

          {/* Tab 2: Account & Security */}
          {activeTab === "security" && (
            <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
              <div>
                <h3 className="font-bold text-gray-900 text-base mb-1">Password Management</h3>
                <p className="text-xs text-gray-500 mb-4">Update your password to keep your student account secure</p>
                <div className="space-y-3 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Current Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={passwords.current}
                        onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                        className="w-full px-3.5 pr-10 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-[#4B9C93]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                        title={showCurrentPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 p-1 rounded-md text-gray-400 hover:text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#4B9C93] transition-colors cursor-pointer"
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      New Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={passwords.newPass}
                        onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                        className="w-full px-3.5 pr-10 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-[#4B9C93]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                        title={showNewPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 p-1 rounded-md text-gray-400 hover:text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#4B9C93] transition-colors cursor-pointer"
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={passwords.confirmPass}
                        onChange={(e) => setPasswords({ ...passwords, confirmPass: e.target.value })}
                        className="w-full px-3.5 pr-10 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-[#4B9C93]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        title={showConfirmPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 p-1 rounded-md text-gray-400 hover:text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#4B9C93] transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-gray-900">Two-Factor Authentication (2FA)</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Require an authentication code when signing in</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTwoFactor((prev) => !prev)}
                    className={`w-12 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      twoFactor ? "bg-[#4B9C93]" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        twoFactor ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4B9C93] hover:bg-[#3d867e] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          )}

          {/* Tab 3: Notifications */}
          {activeTab === "notifications" && (
            <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-5">
              <h3 className="font-bold text-gray-900 text-base mb-2">Notification Preferences</h3>

              {[
                { key: "applicationUpdates", title: "Application Status Alerts", desc: "Get notified when an employer reviews, shortlists, or schedules an interview." },
                { key: "recruiterMessages", title: "Direct Chat Messages", desc: "Receive immediate notification when recruiters or peers message you." },
                { key: "weeklyInternshipsDigest", title: "Weekly Internships Digest", desc: "A curated weekly email of top internships matching your verified skills." },
                { key: "marketingEmails", title: "Platform Announcements", desc: "Updates about new platform features, hackathons, and webinars." },
              ].map(({ key, title, desc }) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50">
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-gray-800">{title}</div>
                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifs({ ...notifs, [key]: !notifs[key] })}
                    className={`w-12 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      notifs[key] ? "bg-[#4B9C93]" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        notifs[key] ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              ))}

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4B9C93] hover:bg-[#3d867e] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Preferences</span>
                </button>
              </div>
            </form>
          )}

          {/* Tab 4: Privacy */}
          {activeTab === "privacy" && (
            <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-5">
              <h3 className="font-bold text-gray-900 text-base mb-2">Privacy & Visibility</h3>

              {[
                { key: "publicProfile", title: "Public Talent Profile", desc: "Allow partner companies and peer developers to find your portfolio via search." },
                { key: "showScoresToRecruiters", title: "Display Verified Skill Scores", desc: "Show percentage scores and test results directly on your applications." },
                { key: "allowDirectMessages", title: "Allow Recruiter Inquiries", desc: "Permit approved tech companies to send interview requests directly." },
              ].map(({ key, title, desc }) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50">
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-gray-800">{title}</div>
                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrivacy({ ...privacy, [key]: !privacy[key] })}
                    className={`w-12 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      privacy[key] ? "bg-[#4B9C93]" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        privacy[key] ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              ))}

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4B9C93] hover:bg-[#3d867e] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Privacy</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
