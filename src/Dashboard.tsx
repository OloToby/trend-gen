import { useState } from 'react';
import {
    CloudUpload,
    Music,
    Play,
    Pause,
    ShieldCheck,
    Lock,
    Unlock,
    Zap,
    LayoutGrid,
    Bell,
    ChevronRight,
    Activity,
    BarChart3,
    Layers,
    Loader2,
    FolderOpen,
    Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// --- Translations ---
const TRANSLATIONS = {
    en: {
        dashboard: "Dashboard",
        projects: "Projects",
        library: "Library",
        analytics: "Analytics",
        brandSafety: "Brand Safety",
        dropAudio: "Drop Confidential Audio (WAV)",
        secureEncryption: "Secure encryption active. Files are auto-deleted after 24h.",
        generatedTrends: "Generated Trends",
        all: "All",
        favorites: "Favorites",
        fitScore: "Fit",
        uiZone: "UI Zone",
        captionZone: "Caption & Audio Zone",
        audio: "Audio",
        video: "Video",
        safeZonesActive: "Safe Zones Active",
        showSafeZones: "Show Safe Zones",
        workspace: "Workspace",
        newViralDrop: "New Viral Drop",
        secureEnv: "Secure Environment",
        newTrend: "+ New Trend",
        processing: "Processing",
        selected: "Selected",
        done: "Done",
        createProject: "Create Project",
        search: "Search...",
    },
    fr: {
        dashboard: "Tableau de bord",
        projects: "Projets",
        library: "Bibliothèque",
        analytics: "Analytique",
        brandSafety: "Sécurité de Marque",
        dropAudio: "Déposer Audio Confidentiel (WAV)",
        secureEncryption: "Chiffrement sécurisé actif. Fichiers supprimés après 24h.",
        generatedTrends: "Trends Générés",
        all: "Tous",
        favorites: "Favoris",
        fitScore: "Score",
        uiZone: "Zone Interface",
        captionZone: "Zone Légende & Audio",
        audio: "Audio",
        video: "Vidéo",
        safeZonesActive: "Zones de Sécurité Actives",
        showSafeZones: "Voir Zones de Sécurité",
        workspace: "Espace de travail",
        newViralDrop: "Nouveau Drop Viral",
        secureEnv: "Environnement Sécurisé",
        newTrend: "+ Nouveau Trend",
        processing: "Traitement",
        selected: "Sélectionné",
        done: "Terminé",
        createProject: "Créer Projet",
        search: "Rechercher...",
    }
};

type View = 'dashboard' | 'projects' | 'library' | 'analytics' | 'brandSafety';

// --- Mock Data ---
const MOCK_TRENDS = [
    {
        id: 1,
        title: "Neon City Drive",
        duration: "18s",
        bpm: 128,
        score: 98,
        status: 'selected',
        thumbnail: "https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&q=80&w=300&h=400"
    },
    {
        id: 2,
        title: "Festival Crowd Energy",
        duration: "15s",
        bpm: 140,
        score: 92,
        status: 'done',
        thumbnail: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=300&h=400"
    },
    {
        id: 3,
        title: "Cyberpunk Glitch",
        duration: "22s",
        bpm: 110,
        score: 88,
        status: 'processing',
        thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=300&h=400"
    },
    {
        id: 4,
        title: "Underground Bass",
        duration: "28s",
        bpm: 135,
        score: 85,
        status: 'done',
        thumbnail: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=300&h=400"
    }
];

// --- Sub-Components (Mock Views) ---

const ProjectsView = ({ t }: { t: any }) => (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">{t.projects}</h2>
            <button className="bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors">
                {t.createProject}
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="group p-5 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all cursor-pointer">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-zinc-800/50 rounded-lg group-hover:bg-zinc-700/50 transition-colors">
                            <FolderOpen className="text-zinc-400" />
                        </div>
                        <span className="text-xs text-zinc-500">2h ago</span>
                    </div>
                    <h3 className="font-medium text-lg mb-1">Campaign {2025 + i}</h3>
                    <p className="text-sm text-zinc-500">12 Assets • 4 Trends</p>
                </div>
            ))}
        </div>
    </div>
);

const LibraryView = ({ t }: { t: any }) => (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">{t.library}</h2>
            <div className="relative">
                <input
                    type="text"
                    placeholder={t.search}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-4 pl-10 text-sm focus:outline-none focus:border-zinc-700 w-64"
                />
                <Filter className="absolute right-3 top-2.5 h-4 w-4 text-zinc-500" />
            </div>
        </div>
        <div className="bg-zinc-900/50 border border-white/5 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
                <thead className="bg-white/5 text-zinc-400 font-medium">
                    <tr>
                        <th className="px-6 py-4">Track Name</th>
                        <th className="px-6 py-4">Artist</th>
                        <th className="px-6 py-4">BPM</th>
                        <th className="px-6 py-4">Key</th>
                        <th className="px-6 py-4">Duration</th>
                        <th className="px-6 py-4">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-white/5 transition-colors">
                            <td className="px-6 py-4 font-medium flex items-center gap-3">
                                <div className="h-8 w-8 bg-zinc-800 rounded flex items-center justify-center">
                                    <Music className="h-4 w-4 text-zinc-400" />
                                </div>
                                Track_Draft_v{i}.wav
                            </td>
                            <td className="px-6 py-4 text-zinc-400">Earring Label</td>
                            <td className="px-6 py-4 text-zinc-400">12{i}</td>
                            <td className="px-6 py-4 text-zinc-400">Cm</td>
                            <td className="px-6 py-4 text-zinc-400">03:4{i}</td>
                            <td className="px-6 py-4">
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                    Ready
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const AnalyticsView = ({ t }: { t: any }) => (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
        <h2 className="text-2xl font-semibold mb-6">{t.analytics}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-xl">
                <h3 className="text-sm text-zinc-500 mb-2">Total Reach</h3>
                <p className="text-3xl font-bold">1.2M</p>
                <span className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
                    <Activity className="h-3 w-3" /> +12% this week
                </span>
            </div>
            <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-xl">
                <h3 className="text-sm text-zinc-500 mb-2">Engagement Rate</h3>
                <p className="text-3xl font-bold">8.4%</p>
                <span className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
                    <Activity className="h-3 w-3" /> +2.1% this week
                </span>
            </div>
            <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-xl">
                <h3 className="text-sm text-zinc-500 mb-2">Conversions</h3>
                <p className="text-3xl font-bold">890</p>
                <span className="text-xs text-zinc-500 mt-1">From bio links</span>
            </div>
        </div>
        <div className="flex-1 bg-zinc-900/50 border border-white/5 rounded-xl p-6 flex items-center justify-center">
            <div className="text-center">
                <BarChart3 className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">Detailed performance chart placeholder</p>
            </div>
        </div>
    </div>
);

const BrandSafetyView = ({ t }: { t: any }) => (
    <div className="flex flex-col h-full animate-in fade-in duration-500 max-w-3xl">
        <h2 className="text-2xl font-semibold mb-2">{t.brandSafety}</h2>
        <p className="text-zinc-400 mb-8">Configure automatic content filtering and brand protection rules.</p>

        <div className="space-y-6">
            <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6 flex items-center justify-between">
                <div>
                    <h3 className="font-medium mb-1">Competitor Logo Detection</h3>
                    <p className="text-sm text-zinc-500">Automatically blur or reject videos with competitor logos.</p>
                </div>
                <div className="h-6 w-11 bg-emerald-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full shadow-sm" />
                </div>
            </div>

            <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6 flex items-center justify-between">
                <div>
                    <h3 className="font-medium mb-1">Safe Zone Enforcement</h3>
                    <p className="text-sm text-zinc-500">Strictly enforce UI safe zones for text placement.</p>
                </div>
                <div className="h-6 w-11 bg-emerald-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full shadow-sm" />
                </div>
            </div>

            <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6">
                <h3 className="font-medium mb-4">Blacklisted Keywords</h3>
                <div className="flex flex-wrap gap-2">
                    {['Nike', 'Adidas', 'Beer', 'Low Quality', 'Glitch'].map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm text-zinc-300 flex items-center gap-2">
                            {tag} <span className="cursor-pointer hover:text-white">×</span>
                        </span>
                    ))}
                    <button className="px-3 py-1 border border-dashed border-zinc-700 rounded-full text-sm text-zinc-500 hover:text-zinc-300 hover:border-zinc-500">
                        + Add Keyword
                    </button>
                </div>
            </div>
        </div>
    </div>
);

// --- Main Components ---

const Sidebar = ({ currentView, setView, t }: { currentView: View, setView: (v: View) => void, t: any }) => (
    <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-64 border-r border-white/5 bg-black/40 backdrop-blur-xl h-screen sticky top-0 flex flex-col p-6 z-10"
    >
        <div className="flex items-center gap-3 mb-10">
            <div className="h-8 w-8 bg-white/10 rounded-lg flex items-center justify-center border border-white/10">
                <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Trend-Gen</span>
        </div>

        <nav className="flex-1 space-y-1">
            <SidebarItem icon={LayoutGrid} label={t.dashboard} active={currentView === 'dashboard'} onClick={() => setView('dashboard')} />
            <SidebarItem icon={Layers} label={t.projects} active={currentView === 'projects'} onClick={() => setView('projects')} />
            <SidebarItem icon={Music} label={t.library} active={currentView === 'library'} onClick={() => setView('library')} />
            <SidebarItem icon={BarChart3} label={t.analytics} active={currentView === 'analytics'} onClick={() => setView('analytics')} />
            <div className="pt-4 mt-4 border-t border-white/5">
                <SidebarItem icon={ShieldCheck} label={t.brandSafety} active={currentView === 'brandSafety'} onClick={() => setView('brandSafety')} />
            </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-800 p-0.5 ring-2 ring-black">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=crop&w=100&h=100" alt="User" className="rounded-full h-full w-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate text-zinc-200">Espoir ADOUWEKONOU</div>
                <div className="text-xs text-zinc-500 truncate">Label EarringMusicOfficiel</div>
            </div>
        </div>
    </motion.div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={cn(
            "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative overflow-hidden",
            active
                ? "bg-white/10 text-white shadow-sm border border-white/5"
                : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
        )}>
        <Icon className={cn("h-4 w-4 transition-colors", active ? "text-white" : "text-zinc-600 group-hover:text-zinc-400")} />
        {label}
    </button>
);

const UploadZone = ({ t }: { t: any }) => (
    <motion.div
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        className="relative group cursor-pointer"
    >
        <div className="relative bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-48 sm:h-56 hover:border-white/10 transition-colors hover:bg-zinc-800/50">
            <div className="h-12 w-12 bg-white/5 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 border border-white/5">
                <CloudUpload className="h-6 w-6 text-zinc-400 group-hover:text-white" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">{t.dropAudio}</h3>
            <p className="text-sm text-zinc-500 max-w-xs">{t.secureEncryption}</p>
        </div>
    </motion.div>
);

const TrendCard = ({ item, t }: { item: any, t: any }) => (
    <motion.div
        layout
        whileHover={{ y: -2 }}
        className={cn(
            "relative overflow-hidden rounded-xl border p-3 flex items-center gap-4 transition-colors group cursor-pointer",
            item.status === 'selected'
                ? "bg-white/10 border-white/20 shadow-lg"
                : "bg-white/5 border-white/5 hover:bg-white/10"
        )}
    >
        <div className="relative h-16 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-900">
            <img
                src={item.thumbnail}
                alt={item.title}
                onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300&h=400";
                }}
                className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            {item.status === 'processing' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 text-white animate-spin" />
                </div>
            )}
        </div>

        <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
                <h4 className="font-medium text-sm text-white truncate pr-2">{item.title}</h4>
                {item.status === 'selected' && <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.5)]" />}
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-500">
                <span className="flex items-center gap-1"><Music className="h-3 w-3" /> {item.bpm} BPM</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {item.duration}</span>
            </div>
        </div>

        <div className="flex flex-col items-end gap-1">
            <div className={cn(
                "text-xs font-bold px-2 py-1 rounded-md border",
                item.score >= 90 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                    item.score >= 80 ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                        "bg-white/5 text-zinc-400 border-white/5"
            )}>
                {item.score}% {t.fitScore}
            </div>
        </div>
    </motion.div>
);

const PhonePreview = ({ t }: { t: any }) => {
    const [showSafeZones, setShowSafeZones] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [lockAudio, setLockAudio] = useState(true);
    const [lockVideo, setLockVideo] = useState(false);

    return (
        <div className="flex flex-col items-center h-full">
            {/* Phone Frame */}
            <div className="relative w-[280px] h-[580px] 2xl:w-[320px] 2xl:h-[640px] bg-black rounded-[40px] border-[6px] border-zinc-900 shadow-2xl overflow-hidden ring-1 ring-zinc-800 z-0">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-black rounded-b-2xl z-20"></div>

                {/* Screen Content */}
                <div className="relative w-full h-full bg-zinc-900">
                    {/* Mock Video Layer */}
                    <img
                        src="https://images.unsplash.com/photo-1542208998-f6dbbb27a72f?auto=format&fit=crop&q=80&w=640&h=1138"
                        alt="Preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80"></div>

                    {/* Safe Zones Overlay */}
                    <AnimatePresence>
                        {showSafeZones && (
                            <>
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="absolute right-0 top-1/4 bottom-20 w-[15%] bg-rose-500/10 border-l border-rose-500/20 pointer-events-none z-10 flex items-center justify-center"
                                >
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="absolute bottom-0 left-0 right-0 h-[20%] bg-rose-500/10 border-t border-rose-500/20 pointer-events-none z-10 flex items-center justify-center"
                                >
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>

                    {/* Data Overlay */}
                    <div className="absolute bottom-6 left-4 right-16 text-white z-20">
                        <div className="font-semibold text-sm drop-shadow-lg mb-1">@earring.music</div>
                        <div className="text-xs opacity-90 drop-shadow-lg mb-2 line-clamp-2">New exclusive drop coming this Friday! 🔥 #techno #newmusic #viral</div>
                        <div className="flex items-center gap-2 text-xs font-medium opacity-80">
                            <Music className="w-3 h-3 animate-spin-slow" />
                            <span>Original Sound - Earring Label</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls Below Phone */}
            <div className="mt-8 flex items-center gap-6 w-full max-w-sm justify-center">
                {/* Lock Toggles */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setLockAudio(!lockAudio)}
                        className={cn(
                            "h-12 w-12 rounded-xl flex items-center justify-center transition-all border",
                            lockAudio
                                ? "bg-zinc-100 text-black border-zinc-200 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                                : "bg-white/5 text-zinc-500 border-white/5 hover:bg-white/10"
                        )}
                    >
                        {lockAudio ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                    </button>
                </div>

                {/* Play/Waveform */}
                <div className="flex-1 flex flex-col items-center gap-2 max-w-[80px]">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="h-14 w-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-white/20"
                    >
                        {isPlaying ? <Pause className="fill-current w-6 h-6 ml-0.5" /> : <Play className="fill-current w-6 h-6 ml-1" />}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setLockVideo(!lockVideo)}
                        className={cn(
                            "h-12 w-12 rounded-xl flex items-center justify-center transition-all border",
                            lockVideo
                                ? "bg-zinc-100 text-black border-zinc-200 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                                : "bg-white/5 text-zinc-500 border-white/5 hover:bg-white/10"
                        )}
                    >
                        {lockVideo ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Safe Zone Toggle */}
            <button
                onClick={() => setShowSafeZones(!showSafeZones)}
                className={cn(
                    "mt-6 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all border",
                    showSafeZones ? "bg-white/10 text-white border-white/10" : "bg-white/5 text-zinc-500 border-transparent hover:text-white"
                )}
            >
                <ShieldCheck className="w-3.5 h-3.5" />
                {showSafeZones ? t.safeZonesActive : t.showSafeZones}
            </button>
        </div>
    );
};

export default function Dashboard() {
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const t = TRANSLATIONS['en'];

    return (
        <div className="flex min-h-screen font-sans bg-slate-950 text-white selection:bg-white/20">
            <Sidebar currentView={currentView} setView={setCurrentView} t={t} />

            <main className="flex-1 p-6 lg:p-10 overflow-hidden h-screen flex flex-col">
                {/* Header */}
                <header className="flex items-center justify-between mb-8 shrink-0">
                    <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>{t.workspace}</span>
                        <ChevronRight className="h-4 w-4" />
                        <span className="text-white">{t.newViralDrop}</span>
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium ml-4">
                            <ShieldCheck className="h-3 w-3" />
                            {t.secureEnv}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative p-2 rounded-full hover:bg-white/5 transition-colors">
                            <Bell className="h-5 w-5 text-zinc-400" />
                            <span className="absolute top-2 right-2 h-2 w-2 bg-rose-500 rounded-full border-2 border-black" />
                        </button>
                        {currentView === 'dashboard' && (
                            <button className="bg-white text-black px-5 py-2 rounded-lg font-semibold hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5">
                                {t.newTrend}
                            </button>
                        )}
                    </div>
                </header>

                {/* View Content */}
                <div className="flex-1 overflow-auto custom-scrollbar">
                    {currentView === 'dashboard' && (
                        <div className="grid grid-cols-12 gap-8 h-full">
                            {/* Left Column (Input & List) */}
                            <div className="col-span-12 lg:col-span-7 flex flex-col gap-8 h-full">
                                <UploadZone t={t} />

                                <div className="flex-1 bg-zinc-900/30 backdrop-blur-sm border border-white/5 rounded-2xl p-6 flex flex-col overflow-hidden">
                                    <div className="flex items-center justify-between mb-6 shrink-0">
                                        <h3 className="font-medium flex items-center gap-2">
                                            <Activity className="h-5 w-5 text-zinc-400" />
                                            {t.generatedTrends}
                                        </h3>
                                        <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/5">
                                            <button className="px-3 py-1 text-xs font-medium bg-white/10 rounded-md text-white shadow-sm">{t.all}</button>
                                            <button className="px-3 py-1 text-xs font-medium text-zinc-500 hover:text-white">{t.favorites}</button>
                                        </div>
                                    </div>

                                    <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
                                        {MOCK_TRENDS.map((trend) => (
                                            <TrendCard key={trend.id} item={trend} t={t} />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column (Preview) */}
                            <div className="col-span-12 lg:col-span-5 bg-zinc-900/30 backdrop-blur-sm border border-white/5 rounded-2xl p-8 flex items-center justify-center relative">
                                <PhonePreview t={t} />
                            </div>
                        </div>
                    )}

                    {currentView === 'projects' && <ProjectsView t={t} />}
                    {currentView === 'library' && <LibraryView t={t} />}
                    {currentView === 'analytics' && <AnalyticsView t={t} />}
                    {currentView === 'brandSafety' && <BrandSafetyView t={t} />}
                </div>
            </main>
        </div>
    );
}
