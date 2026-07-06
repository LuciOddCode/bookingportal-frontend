'use client'

import { useEffect, useState } from "react";
import { 
    Users, ShieldAlert, User, Hotel, Search, Filter, Trash2, Edit2, Loader2, ArrowLeft, RefreshCw 
} from "lucide-react";
import Link from "next/link";
import apiClient from "@/lib/apiClient";

interface UserProfile {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
    role: number;
    joinedDate: string;
    organization?: {
        _id: string;
        name: string;
    };
}

export default function AdminUsersPage() {
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    
    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState<string>("ALL");

    // Editing State
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [newRoleVal, setNewRoleVal] = useState<number>(2);

    // Fetch profile and check auth
    useEffect(() => {
        async function checkAuthAndFetchUsers() {
            try {
                // 1. Fetch current user profile
                const meRes = await apiClient.get('/api/auth/me');
                if (meRes.data.success) {
                    const profile = meRes.data.data;
                    setCurrentUser(profile);
                    
                    if (profile.role !== 0) {
                        setError("Access Denied. Only Super Admins can access this panel.");
                        setIsLoading(false);
                        return;
                    }
                    
                    // 2. Fetch all users
                    await refreshUserList();
                } else {
                    setError("Failed to verify user session.");
                    setIsLoading(false);
                }
            } catch (err: any) {
                setError(err.response?.data?.error || "Unauthorized access. Please log in.");
                setIsLoading(false);
            }
        }
        checkAuthAndFetchUsers();
    }, []);

    async function refreshUserList() {
        setIsLoading(true);
        try {
            const usersRes = await apiClient.get('/api/auth/user/all');
            if (usersRes.data.success) {
                setUsers(usersRes.data.data);
            } else {
                setError("Failed to retrieve user accounts.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Error retrieving users.");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleDeleteUser(userId: string, name: string) {
        if (!confirm(`Are you sure you want to delete user "${name}"?`)) {
            return;
        }

        setIsActionLoading(true);
        setError("");
        setSuccessMessage("");
        try {
            const res = await apiClient.delete(`/api/auth/user/delete-user/${userId}`);
            if (res.data.success) {
                setSuccessMessage(`User "${name}" deleted successfully.`);
                setUsers(prev => prev.filter(u => u._id !== userId));
            } else {
                setError(res.data.error || "Failed to delete user.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Error deleting user account.");
        } finally {
            setIsActionLoading(false);
        }
    }

    async function handleUpdateRole(userId: string) {
        setIsActionLoading(true);
        setError("");
        setSuccessMessage("");
        try {
            const res = await apiClient.post('/api/auth/user/edit-user', {
                _id: userId,
                role: newRoleVal
            });
            if (res.data.success) {
                setSuccessMessage("User role updated successfully.");
                setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRoleVal } : u));
                setEditingUserId(null);
            } else {
                setError(res.data.error || "Failed to update user role.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Error editing user role.");
        } finally {
            setIsActionLoading(false);
        }
    }

    // Role display helpers
    function getRoleBadge(roleNum: number) {
        switch (roleNum) {
            case 0:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 border border-red-200">
                        <ShieldAlert className="h-3 w-3" />
                        Super Admin
                    </span>
                );
            case 1:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
                        <Hotel className="h-3 w-3" />
                        Hotel Staff (Host)
                    </span>
                );
            case 2:
            default:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
                        <User className="h-3 w-3" />
                        Customer (Guest)
                    </span>
                );
        }
    }

    // Filtered lists
    const filteredUsers = users.filter(user => {
        const fullName = `${user.firstName} ${user.lastName || ""}`.toLowerCase();
        const email = user.email.toLowerCase();
        const matchesQuery = fullName.includes(searchQuery.toLowerCase()) || email.includes(searchQuery.toLowerCase());
        
        if (roleFilter === "ALL") return matchesQuery;
        if (roleFilter === "SUPER_ADMIN") return matchesQuery && user.role === 0;
        if (roleFilter === "HOTEL_STAFF") return matchesQuery && user.role === 1;
        if (roleFilter === "CUSTOMER") return matchesQuery && user.role === 2;
        return matchesQuery;
    });

    const stats = {
        total: users.length,
        superAdmins: users.filter(u => u.role === 0).length,
        hotelStaff: users.filter(u => u.role === 1).length,
        customers: users.filter(u => u.role === 2).length,
    };

    if (isLoading && users.length === 0) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-brand-500" />
                <span className="text-sm font-semibold text-ink-500">Loading directory...</span>
            </div>
        );
    }

    if (error && (!currentUser || currentUser.role !== 0)) {
        return (
            <main className="mx-auto max-w-4xl px-4 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 mb-4">
                    <ShieldAlert className="h-8 w-8" />
                </div>
                <h1 className="text-2xl font-bold text-ink-900">Access Denied</h1>
                <p className="mt-2 text-ink-600 max-w-md mx-auto">{error}</p>
                <div className="mt-6">
                    <Link href="/" className="inline-flex items-center gap-2 font-semibold text-brand-600 hover:text-brand-700">
                        <ArrowLeft className="h-4 w-4" /> Return to Home
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-ink-900">User accounts directory</h1>
                    <p className="text-sm text-ink-600">Developer developer team super admin access layer to manage portal user permissions.</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={refreshUserList}
                        disabled={isLoading}
                        className="flex items-center gap-2 rounded-xl border border-ink-300 bg-surface px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-55"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    <Link href="/" className="flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-800">
                        <ArrowLeft className="h-4 w-4" /> Home
                    </Link>
                </div>
            </div>

            {/* Notification Messages */}
            {successMessage && (
                <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
                    {successMessage}
                </div>
            )}
            {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-brand-700">
                    {error}
                </div>
            )}

            {/* Stats Panel */}
            <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-ink-200 bg-surface p-4 shadow-sm">
                    <div className="flex items-center justify-between text-ink-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Total Users</span>
                        <Users className="h-5 w-5 text-ink-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-ink-900">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-ink-200 bg-surface p-4 shadow-sm">
                    <div className="flex items-center justify-between text-ink-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Guests / Stays</span>
                        <User className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-800">{stats.customers}</p>
                </div>
                <div className="rounded-2xl border border-ink-200 bg-surface p-4 shadow-sm">
                    <div className="flex items-center justify-between text-ink-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Hosts / Hotel Staff</span>
                        <Hotel className="h-5 w-5 text-indigo-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-indigo-800">{stats.hotelStaff}</p>
                </div>
                <div className="rounded-2xl border border-ink-200 bg-surface p-4 shadow-sm">
                    <div className="flex items-center justify-between text-ink-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Super Admins</span>
                        <ShieldAlert className="h-5 w-5 text-red-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-red-800">{stats.superAdmins}</p>
                </div>
            </section>

            {/* Search and Filters */}
            <section className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-ink-200 bg-surface p-4 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                    <input 
                        type="text" 
                        placeholder="Search by name or email..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-xl border border-ink-300 bg-surface pl-10 pr-4 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-ink-400" />
                    <select 
                        value={roleFilter} 
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="rounded-xl border border-ink-300 bg-surface px-4 py-2.5 text-sm font-semibold text-ink-700 outline-none cursor-pointer focus:ring-2 focus:ring-brand-300"
                    >
                        <option value="ALL">All Roles</option>
                        <option value="CUSTOMER">Guests (Customer)</option>
                        <option value="HOTEL_STAFF">Hosts (Hotel Staff)</option>
                        <option value="SUPER_ADMIN">Super Admins</option>
                    </select>
                </div>
            </section>

            {/* Users Table */}
            <section className="mt-6 overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-ink-200 bg-ink-50 text-xs font-semibold uppercase tracking-wider text-ink-600">
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4">Status / Role</th>
                                <th className="px-6 py-4">Hotel / Org</th>
                                <th className="px-6 py-4">Date Joined</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-100 text-sm text-ink-800">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr key={user._id} className="hover:bg-ink-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-ink-900">
                                                {user.firstName} {user.lastName || ""}
                                            </div>
                                            <div className="text-xs text-ink-500 mt-0.5">{user.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {editingUserId === user._id ? (
                                                <div className="flex items-center gap-1.5">
                                                    <select 
                                                        value={newRoleVal} 
                                                        onChange={(e) => setNewRoleVal(Number(e.target.value))}
                                                        className="rounded-lg border border-ink-300 bg-surface px-2 py-1 text-xs text-ink-800 outline-none"
                                                    >
                                                        <option value={2}>Customer (Guest)</option>
                                                        <option value={1}>Hotel Staff (Host)</option>
                                                        <option value={0}>Super Admin</option>
                                                    </select>
                                                    <button 
                                                        onClick={() => handleUpdateRole(user._id)}
                                                        disabled={isActionLoading}
                                                        className="rounded-lg bg-brand-500 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
                                                    >
                                                        Save
                                                    </button>
                                                    <button 
                                                        onClick={() => setEditingUserId(null)}
                                                        className="rounded-lg border border-ink-300 bg-surface px-2 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-100"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                getRoleBadge(user.role)
                                            )}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-ink-600">
                                            {user.role === 1 && user.organization ? (
                                                <span className="flex items-center gap-1.5">
                                                    <Hotel className="h-4 w-4 text-indigo-400 shrink-0" />
                                                    {user.organization.name || "Default Org"}
                                                </span>
                                            ) : (
                                                <span className="text-ink-400">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-ink-500">
                                            {new Date(user.joinedDate).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {editingUserId !== user._id && (
                                                    <button 
                                                        title="Edit Role"
                                                        onClick={() => {
                                                            setEditingUserId(user._id);
                                                            setNewRoleVal(user.role);
                                                        }}
                                                        className="p-2 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                                
                                                <button 
                                                    title="Delete User"
                                                    disabled={isActionLoading || (currentUser && currentUser._id === user._id)}
                                                    onClick={() => handleDeleteUser(user._id, `${user.firstName} ${user.lastName || ""}`)}
                                                    className="p-2 rounded-lg text-ink-400 hover:bg-red-50 hover:text-brand-700 transition disabled:opacity-30"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center font-medium text-ink-400">
                                        No user accounts match your search filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}
