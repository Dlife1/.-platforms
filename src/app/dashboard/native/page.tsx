
'use client';

import React from 'react';
import Link from 'next/link';
import { 
    Star, 
    CheckCircle, 
    Mic, 
    Search, 
    Globe, 
    Youtube, 
    Lightbulb, 
    Home, 
    Target,
    BookOpen,
    PlusCircle,
    User,
    Wifi,
    Battery,
    Signal,
    Smartphone
} from 'lucide-react';
import Image from 'next/image';

// --- Mock Data based on the image ---
const activeProject = {
  title: "Orion's Belt",
  description: "Orion's Best Music Video Gen Cont...",
  status: "Rendering 4/7 TAK",
  progress: 23.7,
  artwork: 'https://picsum.photos/seed/orion/100/100',
};

const otherProject = {
    title: "Eivveetter",
    description: "Revenue share model for STEM-based content...",
    logo: "L-AZ"
}

const aiTools = [
  { name: 'AI Lyric & Sentiment Analyzer', icon: Mic, platform: 'LinKZ' },
  { name: 'New Album AI Metadata', icon: Search, platform: 'Sectibe' },
  { name: 'VersaTune Flow', icon: Search, platform: 'Ricler' },
  { name: 'VoraTube Placement Radar', icon: Globe, platform: 'LinKZ' },
  { name: 'YouTube Placement Radar', icon: Youtube, platform: 'LinKZ' },
];

const catalogImages = [
    { src: 'https://picsum.photos/seed/catalog1/200/200', label: 'DAT' },
    { src: 'https://picsum.photos/seed/catalog2/200/200', label: 'JNT' },
    { src: 'https://picsum.photos/seed/catalog3/200/200', label: 'INS' },
    { src: 'https://picsum.photos/seed/catalog4/200/200', label: '20.1' },
];

const geminiSuggestions = [
    "Optimize 'Orion's bio for for anitch listener.",
    "Tortivande Spatial Audio c tloid podion."
];

// --- Bottom Nav Icons ---
const bottomNavItems = [
    { icon: Home, label: 'Dashboard', active: true, href: '/dashboard' },
    { icon: Target, label: 'Radar', href: '/dashboard/mission-control' },
    { icon: BookOpen, label: 'Projects', href: '/dashboard/upload' },
    { icon: PlusCircle, label: 'Album Build', href: '/dashboard/assembler' },
];


// --- UI Components ---
const TopStatusBar = () => (
    <div className="flex justify-between items-center px-4 text-xs font-semibold text-white">
        <span>9:41</span>
        <div className="flex items-center gap-1">
            <Signal size={14} />
            <Wifi size={14} />
            <Battery size={16} />
        </div>
    </div>
);

const Header = () => (
    <div className="p-4">
        <div className="flex justify-between items-center text-white mb-2">
            <span className="font-bold">32397</span>
            <div className="flex items-center gap-2 p-1 bg-white/10 rounded-md">
                <div className="w-6 h-6 bg-white/20 rounded"></div>
                <div className="w-6 h-6 bg-transparent rounded">
                    <span className="font-serif text-lg italic">II</span>
                </div>
            </div>
        </div>
        <p className="text-sm font-light text-slate-300">Choose Pathway Selector</p>
    </div>
);

const ActiveProjectsCard = () => (
    <div className="bg-slate-800/50 border border-green-400/30 rounded-2xl p-4 shadow-lg glow-border glow-sm">
        <h3 className="font-bold text-lg text-white mb-3">Active Projects</h3>
        <div className="bg-slate-900/50 rounded-xl p-3">
             <div className="flex gap-4">
                <Image src={activeProject.artwork} alt="Artwork" width={64} height={64} className="rounded-lg flex-shrink-0" />
                <div className="flex-grow">
                    <h4 className="font-bold text-white">{activeProject.title}</h4>
                    <p className="text-slate-400 text-xs">{activeProject.description}</p>
                    <p className="text-slate-400 text-xs mt-1">{activeProject.status}</p>
                </div>
                 <div className="text-right flex-shrink-0">
                    <p className="font-bold text-green-400 text-lg">{activeProject.progress}%</p>
                    <button className="text-xs bg-green-500/80 text-white font-semibold py-1 px-3 rounded-full mt-2">Complete</button>
                 </div>
            </div>
        </div>
        <div className="flex justify-between items-center mt-3 p-3">
             <div>
                <h4 className="font-bold text-white">{otherProject.title}</h4>
                <p className="text-slate-400 text-xs">{otherProject.description}</p>
            </div>
            <div className="text-xs font-bold bg-purple-600 text-white rounded-md px-2 py-0.5">{otherProject.logo}</div>
        </div>
    </div>
);

const GeminiProjectHubCard = () => (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 shadow-lg">
        <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-white">Gemini AI Project Hub</h3>
            <Star className="text-slate-400" size={20} />
        </div>
        <p className="text-slate-400 text-sm mt-1 leading-tight">
            Denie ricreuarodos ppat itoutiamed kemokdydea. Orane deft itopot med obv bua fae Rompp ACRERE an & DaDiGounds the onveraMS compretdims. / the corsaan bantodd fuisise.
        </p>
    </div>
);

const AiToolCatalogCard = () => (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 shadow-lg">
        <h3 className="font-bold text-lg text-white mb-3">AI Tool Catalog</h3>
        <div className="grid grid-cols-4 gap-2 mb-4">
            {catalogImages.map((img, i) => (
                <div key={i} className="relative aspect-square">
                    <Image src={img.src} alt={`Catalog item ${''}${i+1}`} fill className="rounded-lg object-cover"/>
                    <div className="absolute inset-0 bg-black/30 flex flex-col justify-between p-1">
                        <span className="text-xs bg-black/50 text-white font-bold rounded-full px-1.5 self-start">AI</span>
                        <button className="text-xs bg-slate-900/80 text-white font-semibold py-1 w-full rounded-md backdrop-blur-sm">Select</button>
                    </div>
                </div>
            ))}
        </div>
        <div className="space-y-3">
            {aiTools.map((tool, i) => (
                <div key={i} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-700 rounded-md">
                            <tool.icon className="w-5 h-5 text-purple-400"/>
                        </div>
                        <div>
                            <p className="font-semibold text-white text-sm">{tool.name}</p>
                            <p className="text-xs text-slate-400">{tool.platform}</p>
                        </div>
                    </div>
                    {tool.platform === 'LinKZ' && <div className="text-xs font-bold bg-purple-600 text-white rounded-md px-2 py-0.5">L-AZ</div>}
                </div>
            ))}
        </div>
    </div>
);

const GeminiSuggestionsCard = () => (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 shadow-lg">
        <h3 className="font-bold text-lg text-white mb-2">Gemini Suggestions...</h3>
        <div className="flex items-end justify-between">
            <div className="space-y-1">
                {geminiSuggestions.map((suggestion, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <p>{suggestion}</p>
                    </div>
                ))}
            </div>
            <button className="flex-shrink-0 flex flex-col items-center justify-center w-20 h-20 bg-purple-600 rounded-full text-white shadow-lg shadow-purple-600/50">
                <Mic size={24}/>
                <span className="text-xs mt-1">Ask Gemini</span>
            </button>
        </div>
    </div>
);

const BottomNavBar = () => (
    <div className="sticky bottom-0 bg-slate-900/70 backdrop-blur-xl border-t border-slate-700/50 p-2">
        <div className="flex justify-around items-center">
            {bottomNavItems.map(item => (
                <Link href={item.href} key={item.label} className={`flex flex-col items-center gap-1 w-16 ${item.active ? 'text-green-400' : 'text-slate-400'}`}>
                    <item.icon size={24} strokeWidth={item.active ? 2.5 : 2} />
                    <span className="text-xs font-medium">{item.label}</span>
                </Link>
            ))}
             <Link href="/dashboard/profile" className="flex flex-col items-center gap-1 w-16 text-slate-400">
                <User size={24} />
                <span className="text-xs font-medium">Profile</span>
            </Link>
        </div>
    </div>
);

// Main Page Component
export default function NativeAppPage() {
    return (
        <div className="font-sans antialiased bg-slate-900 text-white w-full min-h-screen">
             {/* Background Gradients */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-900/50 opacity-50"></div>
                <div className="absolute top-[-20%] left-[-20%] w-96 h-96 bg-purple-900/30 rounded-full filter blur-3xl animate-pulse"></div>
                <div className="absolute bottom-[-20%] right-[-20%] w-96 h-96 bg-indigo-900/30 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="relative mx-auto max-w-sm w-full bg-[#0d1222] min-h-screen flex flex-col shadow-2xl shadow-black/50">
                <div className="flex-grow pt-4">
                    <TopStatusBar />
                    <div className="p-4 space-y-4">
                        <Header />
                        <ActiveProjectsCard />
                        <GeminiProjectHubCard />
                        <AiToolCatalogCard />
                        <GeminiSuggestionsCard />
                    </div>
                </div>
                <BottomNavBar />
            </div>
        </div>
    );
}
