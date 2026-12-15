"use client";

import { useEffect, useState } from "react";
import { Users, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "vendor" | "admin";
  businessName?: string;
  subscriptionPlan?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users`,
          {
            headers: { Authorization: `Bearer ${data.token}` },
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load users.");
        }

        if (!cancelled) {
          setUsers(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Something went wrong.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const updateRole = async (userId: string, role: User["role"]) => {
    if (updatingId) return;

    const selectedUser = users.find((user) => user._id === userId);

    if (!selectedUser || selectedUser.role === role) return;

    const confirmed = window.confirm(
      `Are you sure you want to change ${selectedUser.name}'s role from ${selectedUser.role} to ${role}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(userId);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update role.");
      }

      setUsers((previous) =>
        previous.map((user) =>
          user._id === userId ? { ...user, role } : user,
        ),
      );

      toast.success(
        `${selectedUser.name}'s role changed to ${role} successfully!`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] px-4 py-8 text-[#292321] dark:bg-[#171717] dark:text-[#f5eee6] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a64b35] dark:text-[#e5a17f]">
            Administration
          </p>
          <h1 className="mt-3 text-3xl font-bold">User Management</h1>
          <p className="mt-2 text-sm text-[#746b64] dark:text-[#b9ada4]">
            View registered users and manage their platform roles.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e9ded3] bg-white p-6 shadow-sm dark:border-[#39312d] dark:bg-[#24211f]">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="text-[#a64b35] dark:text-[#e5a17f]" />
              <h2 className="text-lg font-semibold">Registered Users</h2>
            </div>
            <span className="rounded-full bg-[#f4ebe1] px-3 py-1 text-sm font-semibold text-[#98432f] dark:bg-[#49352c] dark:text-[#e6a17f]">
              {users.length} users
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoaderCircle className="animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#857a72]">
              No users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-175 text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eee3d8] text-[#857a72] dark:border-[#39312d]">
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Business</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-[#eee3d8] last:border-0 dark:border-[#39312d]"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold">{user.name}</p>
                        <p className="mt-1 text-xs text-[#857a72]">
                          {user.email}
                        </p>
                      </td>
                      <td className="px-4 py-4">{user.businessName || "—"}</td>
                      <td className="px-4 py-4">
                        {user.role === "vendor" ? (
                          <span className="font-medium capitalize">
                            {user.subscriptionPlan || "free"}
                          </span>
                        ) : (
                          <span className="text-[#857a72]">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={user.role}
                          disabled={
                            updatingId !== null || user.role === "admin"
                          }
                          onChange={(event) =>
                            updateRole(
                              user._id,
                              event.target.value as User["role"],
                            )
                          }
                          className="rounded-lg border border-[#e9ded3] bg-[#faf7f2] px-3 py-2 text-sm capitalize outline-none focus:border-[#a64b35] disabled:opacity-60 dark:border-[#493c35] dark:bg-[#302824]"
                        >
                          <option value="customer">Customer</option>
                          <option value="vendor">Vendor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
