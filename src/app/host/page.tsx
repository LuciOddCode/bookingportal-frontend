'use client'

import { useEffect, useState } from "react";
import { 
    Building2, Hotel, Plus, Info, CheckCircle2, ShieldAlert, DollarSign, MapPin, 
    ArrowLeft, Loader2, Mail, Phone, MessageSquare, RefreshCw 
} from "lucide-react";
import Link from "next/link";
import apiClient from "@/lib/apiClient";

interface HotelProperty {
    _id: string;
    name: string;
    description: string;
    email: string;
    phone: string;
    whatsApp: string;
    location: string;
    city: string;
    propertyType: string;
    priceRange: string;
    rating: number;
    photos?: Array<{
        _id: string;
        path: string;
        url?: string;
        originalName?: string;
        name?: string;
        isUrl?: boolean;
    }>;
}

export default function HostDashboardPage() {
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [properties, setProperties] = useState<HotelProperty[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Form inputs state
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [whatsApp, setWhatsApp] = useState("");
    const [location, setLocation] = useState("");
    const [city, setCity] = useState("");
    const [propertyType, setPropertyType] = useState("Hotel");
    const [priceRange, setPriceRange] = useState("");

    // File upload states
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            
            if (filesArray.length > 6) {
                setError("You can select a maximum of 6 images.");
                return;
            }
            setError("");
            setSelectedFiles(filesArray);

            // Generate previews
            const previewUrls = filesArray.map(file => URL.createObjectURL(file));
            setPreviews(previewUrls);
        }
    }

    useEffect(() => {
        async function initHostDashboard() {
            try {
                // 1. Authenticate user
                const meRes = await apiClient.get('/api/auth/me');
                if (meRes.data.success) {
                    const profile = meRes.data.data;
                    setCurrentUser(profile);

                    // Block standard customers
                    if (profile.role !== 1 && profile.role !== 0) {
                        setError("Access Denied. Only Host members (Hotel Staff) and Super Admins can access this panel.");
                        setIsLoading(false);
                        return;
                    }

                    // 2. Fetch properties
                    await refreshProperties();
                } else {
                    setError("Failed to verify host credentials.");
                    setIsLoading(false);
                }
            } catch (err: any) {
                setError(err.response?.data?.error || "Unauthorized. Please log in first.");
                setIsLoading(false);
            }
        }
        initHostDashboard();
    }, []);

    async function refreshProperties() {
        setIsLoading(true);
        try {
            const propertiesRes = await apiClient.get('/api/auth/property/all');
            if (propertiesRes.data.success) {
                setProperties(propertiesRes.data.data);
            } else {
                setError("Failed to fetch property listings.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Error fetching property directory.");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleAddProperty(event: React.FormEvent) {
        event.preventDefault();
        setError("");
        setSuccessMessage("");
        setIsActionLoading(true);

        let uploadedPhotoIds: string[] = [];

        if (selectedFiles.length > 0) {
            const formData = new FormData();
            selectedFiles.forEach(file => {
                formData.append('upload', file);
            });

            try {
                const uploadRes = await apiClient.post('/api/auth/upload/upload-file', formData);

                if (uploadRes.data.success) {
                    uploadedPhotoIds = uploadRes.data.data;
                } else {
                    setError("Failed to upload hotel photos.");
                    setIsActionLoading(false);
                    return;
                }
            } catch (err: any) {
                setError(err.response?.data?.error || "Error uploading photos. Please check file sizes and formats.");
                setIsActionLoading(false);
                return;
            }
        }

        const payload = {
            name,
            description,
            email,
            phone,
            whatsApp,
            location,
            city,
            propertyType,
            priceRange,
            photos: uploadedPhotoIds,
            rating: 0,
            rooms: [],
            facilities: {
                breakfast: false,
                lunchAndDinner: false,
                petsAllowed: false,
                privatePool: false,
                swimmingPool: false,
                activities: [],
                safety: [],
                livingArea: [],
                mediaAndTechnology: [],
                parking: []
            },
            tags: [],
            GoogleMapLink: ""
        };

        try {
            const res = await apiClient.post('/api/auth/property/create', payload);
            if (res.data.success) {
                setSuccessMessage(`Hotel "${name}" successfully listed!`);
                // Clear fields
                setName("");
                setDescription("");
                setEmail("");
                setPhone("");
                setWhatsApp("");
                setLocation("");
                setCity("");
                setPriceRange("");
                setSelectedFiles([]);
                setPreviews([]);
                
                // Refresh listings
                await refreshProperties();
            } else {
                setError(res.data.error || "Failed to list property.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Failed to create property. Verify all fields are valid.");
        } finally {
            setIsActionLoading(false);
        }
    }

    if (isLoading && properties.length === 0) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-brand-500" />
                <span className="text-sm font-semibold text-ink-500">Loading Host Workspace...</span>
            </div>
        );
    }

    if (error && (!currentUser || (currentUser.role !== 1 && currentUser.role !== 0))) {
        return (
            <main className="mx-auto max-w-4xl px-4 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-brand-600 mb-4">
                    <ShieldAlert className="h-8 w-8" />
                </div>
                <h1 className="text-2xl font-bold text-ink-900">Access Denied</h1>
                <p className="mt-2 text-ink-600 max-w-md mx-auto">{error}</p>
                <div className="mt-6">
                    <Link href="/" className="inline-flex items-center gap-2 font-semibold text-brand-600 hover:text-brand-700">
                        <ArrowLeft className="h-4 w-4" /> Return to Guest Experience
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
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">Host workspace</span>
                    <h1 className="text-3xl font-bold tracking-tight text-ink-900 mt-1">
                        Welcome back, {currentUser?.firstName || "Host"}
                    </h1>
                    <p className="text-sm text-ink-600 mt-1">
                        Publish new hotel details, edit room info, and keep everything updated.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={refreshProperties}
                        disabled={isLoading}
                        className="flex items-center gap-2 rounded-xl border border-ink-300 bg-surface px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-55"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh Listings
                    </button>
                    <Link href="/" className="flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-800">
                        <ArrowLeft className="h-4 w-4" /> Guest Experience
                    </Link>
                </div>
            </div>

            {/* Notification Messages */}
            {successMessage && (
                <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                    {successMessage}
                </div>
            )}
            {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-brand-700 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-brand-600 shrink-0" />
                    {error}
                </div>
            )}

            {/* Dashboard grid */}
            <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                
                {/* Left: Create listing form */}
                <div className="rounded-3xl border border-ink-200 bg-surface p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Plus className="h-5 w-5 text-brand-500" />
                        <h2 className="text-xl font-bold text-ink-900">List a new hotel / property</h2>
                    </div>
                    <p className="text-sm text-ink-500 mb-6">Provide accurate details for travelers booking in Sri Lanka.</p>

                    <form onSubmit={handleAddProperty} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">Hotel Name</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="e.g. Grand Oasis Resort" 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">Property Type</label>
                                <select 
                                    value={propertyType} 
                                    onChange={(e) => setPropertyType(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none cursor-pointer focus:ring-2 focus:ring-brand-300 bg-surface"
                                >
                                    <option value="Hotel">Hotel</option>
                                    <option value="Villa">Villa</option>
                                    <option value="Resort">Resort</option>
                                    <option value="Apartment">Apartment</option>
                                    <option value="Guesthouse">Guesthouse</option>
                                    <option value="Homestay">Homestay</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-ink-700">Description</label>
                            <textarea 
                                required 
                                placeholder="Describe the rooms, style, views, features, and key guest details..." 
                                value={description} 
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">Email</label>
                                <input 
                                    type="email" 
                                    required 
                                    placeholder="contact@hotel.com" 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">Phone</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="+94 11 2345 678" 
                                    value={phone} 
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">WhatsApp</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="+94 77 1234 567" 
                                    value={whatsApp} 
                                    onChange={(e) => setWhatsApp(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1 sm:col-span-2">
                                <label className="text-xs font-semibold text-ink-700">Street Address / Location</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="e.g. 12 Galle Road, Colombo 03" 
                                    value={location} 
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-ink-700">City</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="e.g. Colombo" 
                                    value={city} 
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-ink-700">Price Range (Nightly Rate)</label>
                            <input 
                                type="text" 
                                required 
                                placeholder="e.g. $120 - $250" 
                                value={priceRange} 
                                onChange={(e) => setPriceRange(e.target.value)}
                                className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm text-ink-800 outline-none focus:ring-2 focus:ring-brand-300"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-ink-700">Hotel Photos (Select 5-6 images)</label>
                            <input 
                                type="file" 
                                multiple 
                                accept="image/*"
                                onChange={handleFileChange}
                                className="w-full text-xs text-ink-600 file:mr-4 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                            />
                            
                            {previews.length > 0 && (
                                <div className="flex gap-2 mt-2 overflow-x-auto pb-1 hide-scrollbar">
                                    {previews.map((url, i) => (
                                        <img 
                                            key={i} 
                                            src={url} 
                                            alt={`Preview ${i+1}`} 
                                            className="w-16 h-12 object-cover rounded-lg border border-ink-200 shrink-0"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <button 
                            disabled={isActionLoading} 
                            className="w-full rounded-xl bg-brand-500 px-4 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-70 transition-colors mt-2"
                        >
                            {isActionLoading ? "Publishing hotel listing..." : "Publish Hotel Listing"}
                        </button>
                    </form>
                </div>

                {/* Right: Listings display */}
                <div className="space-y-4">
                    <div className="rounded-3xl border border-ink-200 bg-surface p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <Building2 className="h-5 w-5 text-indigo-500" />
                            <h2 className="text-xl font-bold text-ink-900">Your listings</h2>
                        </div>
                        <p className="text-sm text-ink-500 mb-6">Review hotels currently published on the platform.</p>

                        <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                            {properties.length > 0 ? (
                                properties.map((prop) => (
                                    <div 
                                        key={prop._id} 
                                        className="rounded-2xl border border-ink-200 p-4 hover:border-brand-300 transition-all flex flex-col gap-2.5 bg-surface-muted"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-ink-900 text-base">{prop.name}</h3>
                                                <div className="flex items-center gap-1 text-xs text-ink-500 mt-1">
                                                    <MapPin className="h-3 w-3 text-brand-500 shrink-0" />
                                                    <span>{prop.location}, {prop.city}</span>
                                                </div>
                                            </div>
                                            <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600 border border-brand-100">
                                                {prop.propertyType}
                                            </span>
                                        </div>

                                        <p className="text-xs text-ink-600 line-clamp-2 leading-relaxed">
                                            {prop.description}
                                        </p>

                                        {prop.photos && prop.photos.length > 0 && (
                                            <div className="flex gap-1.5 overflow-x-auto pb-1 mt-1 shrink-0 hide-scrollbar">
                                                {prop.photos.map((photo: any, index: number) => {
                                                    const photoUrl = typeof photo === 'object' ? (photo.url || photo.path) : photo;
                                                    return (
                                                        <img 
                                                            key={index} 
                                                            src={photoUrl} 
                                                            alt={`${prop.name} ${index + 1}`} 
                                                            className="w-16 h-12 object-cover rounded-lg border border-ink-200 shrink-0"
                                                        />
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="border-t border-ink-200/60 pt-2.5 mt-1 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-600">
                                            <div className="flex items-center gap-1.5">
                                                <DollarSign className="h-3.5 w-3.5 text-slate-500" />
                                                <span>Price: <strong className="text-ink-800">{prop.priceRange}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Mail className="h-3.5 w-3.5 text-slate-500" />
                                                <span>{prop.email}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Phone className="h-3.5 w-3.5 text-slate-500" />
                                                <span>{prop.phone}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 rounded-2xl border-2 border-dashed border-ink-300 p-6">
                                    <Building2 className="h-10 w-10 mx-auto text-ink-400 mb-3" />
                                    <h4 className="font-semibold text-ink-800">No hotels registered yet</h4>
                                    <p className="text-xs text-ink-500 mt-1 max-w-xs mx-auto">
                                        Use the form on the left to add your first property listing.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
