import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Trash2,
  X,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Check,
  Eye,
  EyeOff,
  AlertTriangle,
  RefreshCw,
  Send,
  Lock,
  Mail,
  UserCheck,
} from "lucide-react";
import { api, getUser } from "./api";

const uid = (u) => u?.id ?? u?._id;

function ChangePasswordModal({ targetUser, onClose, onSuccess }) {
  const currentUser = getUser();
  const isSelf = uid(targetUser) === uid(currentUser);

  const [otpSent, setOtpSent] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCooldown = (seconds = 60) => {
    setCooldown(seconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleRequestOtp = async () => {
    setSendingOtp(true);
    setError("");
    try {
      const res = await api.requestPasswordOtp(isSelf ? undefined : uid(targetUser));
      setOtpSent(true);
      setMaskedEmail(res.maskedEmail || currentUser?.email || "your registered email");
      if (res.devOtp) {
        setOtp(res.devOtp);
        setIsSandbox(Boolean(res.isMock));
        setSuccess(
          res.isMock
            ? `Sandbox Mode: Email provider not configured in .env. Your code is ${res.devOtp} (auto-filled below).`
            : `Verification code sent to ${res.maskedEmail || "your email"}.`
        );
      } else {
        setSuccess(`Verification code sent to ${res.maskedEmail || "your email"}. Check your inbox.`);
      }
      startCooldown(60);
    } catch (err) {
      setError(err.message || "Failed to send verification code. Please check email settings.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!otp || otp.trim().length !== 6) {
      setError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setVerifying(true);
    try {
      const res = await api.verifyPasswordOtp({
        targetUserId: isSelf ? undefined : uid(targetUser),
        otp: otp.trim(),
        newPassword,
      });

      setSuccess(res.message || "Password changed successfully!");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1400);
    } catch (err) {
      setError(err.message || "Verification failed. Check the OTP code and try again.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-navy border border-gold/30">
              <KeyRound size={20} className="text-gold" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-navy">
                {isSelf ? "Change Your Password" : `Change Password: ${targetUser?.name}`}
              </h2>
              <p className="text-xs text-slate-500">
                {isSelf
                  ? "Identity verification required via your email"
                  : `Administrator password reset for ${targetUser?.role || "user"}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* User Card */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 flex items-center justify-between text-xs">
          <div>
            <div className="font-semibold text-navy">{targetUser?.name}</div>
            <div className="text-slate-500">{targetUser?.email}</div>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              targetUser?.role === "admin"
                ? "bg-gold/20 text-[#8F7015]"
                : "bg-navy/10 text-navy"
            }`}
          >
            {targetUser?.role === "admin" ? "Admin" : "Editor"}
          </span>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
            <AlertTriangle size={15} className="shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        {isSandbox && (
          <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200 leading-relaxed">
            <span className="font-bold">Sandbox Mode Notice:</span> Your server currently has <code>EMAIL_PROVIDER=mock</code> or unset, so no real email was dispatched to Gmail. For convenience, the generated OTP (<strong>{otp}</strong>) has been auto-filled below. To receive real emails in Gmail, configure Gmail SMTP in <code>backend/.env</code>.
          </div>
        )}

        {/* Step 1: Send OTP */}
        {!otpSent ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs text-blue-900 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-navy">
                <ShieldCheck size={14} className="text-navy" />
                <span>Two-Step Identity Verification</span>
              </div>
              <p className="leading-relaxed text-slate-600">
                {isSelf
                  ? `To ensure your account is protected, we will send a 6-digit numeric OTP code to your registered email (${currentUser?.email}).`
                  : `For security, an OTP code will be sent to your administrator email (${currentUser?.email}) to confirm you authorize this password change.`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={sendingOtp || cooldown > 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white hover:bg-navy-2 transition disabled:opacity-60 cursor-pointer shadow-xs"
            >
              {sendingOtp ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Sending Verification Code...</span>
                </>
              ) : cooldown > 0 ? (
                <span>Resend available in {cooldown}s</span>
              ) : (
                <>
                  <Send size={16} />
                  <span>Send Verification Code (OTP) to Gmail</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Step 2: Enter OTP & New Password */
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  6-Digit OTP Code
                </label>
                <span className="text-[11px] text-slate-500">Sent to {maskedEmail}</span>
              </div>
              <input
                id="otp-code-input"
                name="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoComplete="one-time-code"
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-center font-mono text-xl font-bold tracking-widest text-navy outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Code is valid for 10 minutes. Check your spam folder if not received.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                New Password
              </label>
              <div className="relative">
                <input
                  id="new-password-input"
                  name="newPassword"
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  required
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Confirm New Password
              </label>
              <input
                id="confirm-password-input"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                minLength={6}
                required
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={cooldown > 0 || sendingOtp}
                className="text-xs font-semibold text-navy hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying || otp.length !== 6 || newPassword.length < 6}
                  className="flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-2 transition disabled:opacity-50 cursor-pointer"
                >
                  {verifying ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function UsersManager() {
  const currentUser = getUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "editor",
    isApproved: true,
  });

  const [passwordModalUser, setPasswordModalUser] = useState(null);

  const load = () => {
    api
      .getUsers()
      .then((data) => setUsers(data.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Check URL query param e.g. ?changePassword=self
  useEffect(() => {
    const changeTarget = searchParams.get("changePassword");
    if (changeTarget && users.length > 0) {
      const me = users.find((u) => uid(u) === currentUser?.id) || currentUser;
      const target = changeTarget === "self" ? me : users.find((u) => uid(u) === changeTarget);
      if (target) {
        setTimeout(() => setPasswordModalUser(target), 0);
      }
      searchParams.delete("changePassword");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, users, currentUser, setSearchParams]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api.createUser(form);
      setFormOpen(false);
      setForm({ name: "", email: "", password: "", role: "editor", isApproved: true });
      setSuccess("New user account created successfully.");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await api.updateUser(id, { role });
      setSuccess("User role updated.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnlock = async (id) => {
    try {
      await api.updateUser(id, { unlock: true });
      setSuccess("Account unlocked.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApprove = async (id, name) => {
    try {
      await api.approveUser(id);
      setSuccess(`Account for ${name || "user"} has been approved.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this user's access? They will no longer be able to log in.")) return;
    try {
      await api.deleteUser(id);
      setSuccess("User removed.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingUsers = users.filter((u) => u.isApproved === false);

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Users & Access Management</h1>
          <p className="mt-1 text-xs text-slate-500">
            Control administrator and editor privileges, identity verifications, and account approvals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const me = users.find((u) => uid(u) === currentUser?.id) || currentUser;
              setPasswordModalUser(me);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy hover:bg-slate-50 transition shadow-2xs cursor-pointer"
          >
            <KeyRound size={15} className="text-gold" />
            <span>Change My Password</span>
          </button>

          <button
            onClick={() => setFormOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-2 transition shadow-xs cursor-pointer"
          >
            <Plus size={16} />
            <span>New User</span>
          </button>
        </div>
      </div>

      {/* Pending Approvals Notice Banner */}
      {pendingUsers.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800 shrink-0">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                  {pendingUsers.length} Account(s) Awaiting Administrator Approval
                </h3>
                <p className="mt-0.5 text-xs text-amber-700">
                  New accounts require explicit approval by an administrator before they are permitted to log in to the school portal.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-xs font-semibold text-red-600 border border-red-200 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")} className="cursor-pointer"><X size={15} /></button>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-700 border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check size={16} />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess("")} className="cursor-pointer"><X size={15} /></button>
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-400">
            <RefreshCw size={20} className="mx-auto mb-2 animate-spin text-slate-300" />
            Loading user directory...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Account Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isCurrent = uid(u) === currentUser?.id;
                  const isApproved = u.isApproved !== false;

                  return (
                    <tr
                      key={uid(u)}
                      className={`hover:bg-slate-50/60 transition ${
                        !isApproved ? "bg-amber-50/30" : ""
                      }`}
                    >
                      {/* Name & Identity */}
                      <td className="px-5 py-3.5 text-navy">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy/10 font-bold text-navy text-xs border border-navy/20">
                            {u.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrent && (
                                <span className="rounded-md bg-navy/10 px-1.5 py-0.2 text-[10px] font-bold text-navy">
                                  You
                                </span>
                              )}
                            </div>
                            {u.isLocked && (
                              <div className="mt-1 flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                                  <Lock size={10} /> Locked (Cool-down)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUnlock(uid(u))}
                                  className="text-[11px] font-bold text-navy hover:underline cursor-pointer"
                                >
                                  Unlock Now
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-3.5 text-slate-600 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Mail size={13} className="text-slate-400" />
                          <span>{u.email}</span>
                        </span>
                      </td>

                      {/* Role Selector */}
                      <td className="px-5 py-3.5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(uid(u), e.target.value)}
                          disabled={isCurrent}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-navy disabled:opacity-50 transition cursor-pointer"
                        >
                          <option value="admin">Administrator</option>
                          <option value="editor">Editor</option>
                        </select>
                      </td>

                      {/* Approval Status */}
                      <td className="px-5 py-3.5">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={13} className="text-emerald-600" />
                            <span>Approved</span>
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-300">
                              <Clock size={13} className="text-amber-600" />
                              <span>Pending Approval</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleApprove(uid(u), u.name)}
                              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition shadow-2xs cursor-pointer"
                              title="Approve access for this user"
                            >
                              <UserCheck size={12} />
                              <span>Approve</span>
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Change Password (OTP-verified) */}
                          <button
                            type="button"
                            onClick={() => setPasswordModalUser(u)}
                            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:bg-slate-100 hover:border-navy transition cursor-pointer shadow-2xs"
                            title={isCurrent ? "Change your password with OTP" : `Change password for ${u.name} (Admin OTP)`}
                          >
                            <KeyRound size={13} className="text-gold" />
                            <span>Password</span>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(uid(u))}
                            disabled={isCurrent}
                            className="rounded-xl p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-20 transition cursor-pointer"
                            aria-label="Remove user access"
                            title="Remove user"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Change Password Modal */}
      {passwordModalUser && (
        <ChangePasswordModal
          targetUser={passwordModalUser}
          onClose={() => setPasswordModalUser(null)}
          onSuccess={() => {
            load();
            setSuccess("Password updated successfully.");
          }}
        />
      )}

      {/* New User Creation Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-gold">
                  <Plus size={18} />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-navy">Add New User</h2>
                  <p className="text-xs text-slate-500">Create a staff account with designated role</p>
                </div>
              </div>
              <button
                onClick={() => setFormOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Full Name
                </label>
                <input
                  id="user-form-name"
                  name="name"
                  required
                  type="text"
                  placeholder="e.g. Ramesh Karki"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Email Address
                </label>
                <input
                  id="user-form-email"
                  name="email"
                  autoComplete="email"
                  required
                  type="email"
                  placeholder="staff@kmes.edu.np"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Temporary Password
                </label>
                <input
                  id="user-form-password"
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  type="password"
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Role
                </label>
                <select
                  id="user-form-role"
                  name="role"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition bg-white"
                >
                  <option value="editor">Editor (Create & manage content)</option>
                  <option value="admin">Administrator (Full access)</option>
                </select>
              </div>

              {/* Approval Checkbox */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isApproved}
                    onChange={(e) => setForm((f) => ({ ...f, isApproved: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy focus:ring-navy"
                  />
                  <div>
                    <span className="text-xs font-bold text-navy block">Approve account immediately</span>
                    <span className="text-[11px] text-slate-500 block leading-tight">
                      When checked, user can log in right away. If unchecked, user will be pending approval.
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-2 transition disabled:opacity-60 cursor-pointer shadow-xs"
                >
                  {saving ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersManager;
