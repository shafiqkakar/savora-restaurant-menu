
"use client";

import type { FormEvent } from "react";

type SecurityProps = {
  inputClass: string;
  currentPassword: string;
  setCurrentPassword: (value: string) => void;
  newPassword: string;
  setNewPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  changingPassword: boolean;
  showCurrentPassword: boolean;
  setShowCurrentPassword: (value: boolean) => void;
  showNewPassword: boolean;
  setShowNewPassword: (value: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (value: boolean) => void;
  handleChangePassword: (e: FormEvent<HTMLFormElement>) => void;
};

export default function Security({
  inputClass,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  changingPassword,
  showCurrentPassword,
  setShowCurrentPassword,
  showNewPassword,
  setShowNewPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  handleChangePassword,
}: SecurityProps) {
  return (
    <section>
      <div className="mb-8">
        <p className="text-[#c6aa79] text-xs tracking-[4px]">
          ACCOUNT PROTECTION
        </p>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
          Security Center
        </h2>

        <p className="text-gray-500 text-sm mt-2">
          Manage your administrator account security.
        </p>
      </div>

      <div className="max-w-3xl bg-[#1c1d18] border border-[#c6aa79]/15 rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-4 mb-7">
          <div className="w-14 h-14 rounded-xl bg-[#c6aa79]/10 flex items-center justify-center text-2xl text-[#c6aa79]">
            ◇
          </div>

          <div>
            <h3 className="text-xl font-serif">
              Change Administrator Password
            </h3>

            <p className="text-xs text-gray-500 mt-1">
              Update your SAVORA account password.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-5">
          {/* CURRENT PASSWORD */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">
              CURRENT PASSWORD
            </label>

            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                className={`${inputClass} pr-16`}
                placeholder="Enter current password"
              />

              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#c6aa79] hover:text-white"
              >
                {showCurrentPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {/* NEW PASSWORD */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">
              NEW PASSWORD
            </label>

            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                className={`${inputClass} pr-16`}
                placeholder="Enter new password (minimum 10 characters)"
              />

              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#c6aa79] hover:text-white"
              >
                {showNewPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">
              CONFIRM NEW PASSWORD
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                className={`${inputClass} pr-16`}
                placeholder="Confirm new password"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#c6aa79] hover:text-white"
              >
                {showConfirmPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={changingPassword}
            className="w-full bg-[#c6aa79] text-[#171713] py-3 rounded-xl text-sm font-semibold hover:bg-[#ddc397] disabled:opacity-50"
          >
            {changingPassword
              ? "Updating Password..."
              : "Update Password"}
          </button>
        </form>

        <div className="mt-7 bg-[#11120f] border border-[#c6aa79]/15 rounded-xl p-5">
          <h4 className="text-sm font-medium">
            Security Recommendations
          </h4>

          <ul className="text-xs text-gray-500 mt-4 space-y-3">
            <li>✓ Use a unique password.</li>
            <li>✓ Never share your login credentials.</li>
            <li>✓ Log out when using a shared computer.</li>
            <li>✓ Keep database credentials private.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
