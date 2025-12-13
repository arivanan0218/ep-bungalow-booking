"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string;
  email: string;
  isLocked: boolean;
  createdAt: string;
  nic: string | null;
  designation: string | null;
  department: string | null;
  _count: {
    bookings: number;
  };
}

export default function AdminUsersClient({ users }: { users: User[] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.nic && u.nic.includes(searchTerm))
  );

  const handleToggleLock = async (userId: string, currentLockStatus: boolean) => {
    const action = currentLockStatus ? "unlock" : "lock";
    
    if (!confirm(`Are you sure you want to ${action} this user account?`)) {
      return;
    }

    setLoading(userId);

    try {
      const res = await fetch(`/api/admin/users/${userId}/lock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lock: !currentLockStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Failed to ${action} user`);
      }

      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  const lockedUsers = filteredUsers.filter((u) => u.isLocked);
  const activeUsers = filteredUsers.filter((u) => !u.isLocked);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <label className="block text-sm font-medium mb-2">
          Search Users
        </label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name, email, or NIC..."
          className="w-full border rounded px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-gray-900">{users.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Active Users</h3>
          <p className="text-3xl font-bold text-green-600">
            {activeUsers.length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Locked Users</h3>
          <p className="text-3xl font-bold text-red-600">
            {lockedUsers.length}
          </p>
        </div>
      </div>

      {lockedUsers.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
          <h2 className="text-xl font-semibold text-red-900 mb-4">
            🔒 Locked Users ({lockedUsers.length})
          </h2>
          <div className="space-y-3">
            {lockedUsers.map((user) => (
              <div
                key={user.id}
                className="flex justify-between items-center bg-white p-4 rounded border border-red-200"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                  {user.nic && (
                    <p className="text-sm text-gray-600">NIC: {user.nic}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {user._count.bookings} booking(s)
                  </p>
                </div>
                <button
                  onClick={() => handleToggleLock(user.id, user.isLocked)}
                  disabled={loading === user.id}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {loading === user.id ? "..." : "Unlock"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">
          Active Users ({activeUsers.length})
        </h2>

        {activeUsers.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No users found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Details
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Bookings
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Joined
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activeUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">
                        {user.name}
                      </div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {user.nic && <div>NIC: {user.nic}</div>}
                      {user.designation && <div>{user.designation}</div>}
                      {user.department && (
                        <div className="text-xs text-gray-500">
                          {user.department}
                        </div>
                      )}
                      {!user.nic && !user.designation && (
                        <span className="text-gray-400 text-xs">
                          No details
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {user._count.bookings}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleLock(user.id, user.isLocked)}
                        disabled={loading === user.id}
                        className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                      >
                        {loading === user.id ? "..." : "Lock"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
