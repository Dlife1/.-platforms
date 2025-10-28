
'use client';

import React from 'react';
import Link from 'next/link';
import { FileUp, Mic, BotMessageSquare, Music, ListMusic, Youtube, CheckCircle, Lightbulb, Users, Map, Heart, Film, Combine, Rocket, FileJson, Link as LinkIcon, Send, Search, LayoutDashboard, User, DollarSign, Wand, Gem, LucideIcon, Smartphone } from 'lucide-react';


// --- DATA & HELPERS ---
// In a real app, this would come from your backend.
const mockProject = {
  title: "Orion's Belt",
  description: "Synthwave track, focusing on 80s nostalgia with a modern twist.",
  status: "Rendering 4/10 TAK",
  progress: 23.7,
  artwork: 'https://placehold.co/100x100/1a1a2e/7f5af0?text=OB',
};

const mockGeminiInsights = {
    sentiment: "Melancholic / Hopeful",
    confidence: 85,
    tags: ["Synthwave", "Retrowave", "80s", "Dreamy"],
    explicit: false,
};

const mockLyrics = `[Verse 1]
Neon dreams in cyber-rain
Synaptic ghosts haunt the machine
Lost the a-data stream
Will find our way home again`;

const allAiTools: { name: string; icon: LucideIcon; platform: string; href: string }[] = [
    { name: 'Dashboard', icon: LayoutDashboard, platform: 'LinKZ', href: '/dashboard' },
    { name: 'Opportunity Analysis', icon: Search, platform: 'LinKZ', href: '/dashboard/opportunities' },
    { name: 'Pitch Automation', icon: Send, platform: 'LinKZ', href: '/dashboard/pitch' },
    { name: 'ARIA Companion', icon: BotMessageSquare, platform: 'LinKZ', href: '/dashboard/aria' },
    { name: 'Album Assembler', icon: Combine, platform: 'LinKZ', href: '/dashboard/assembler' },
    { name: 'Music Upload & Mgmt', icon: FileUp, platform: 'LinKZ', href: '/dashboard/upload' },
    { name: 'Impact Profile', icon: User, platform: 'LinKZ', href: '/dashboard/profile' },
    { name: 'Cash Out', icon: DollarSign, platform: 'LinKZ', href: '/dashboard/cash-out' },
    { name: 'Manage Connections', icon: LinkIcon, platform: 'LinKZ', href: '/dashboard/connections' },
    { name: 'Mission Control', icon: Rocket, platform: 'MCP', href: '/dashboard/mission-control' },
    { name: 'Debrief Importer', icon: FileJson, platform: 'MCP', href: '/dashboard/debrief' },
    { name: 'Catalyst GTM', icon: Wand, platform: 'LinKZ', href: '/dashboard/studio' },
    { name: 'Gemini Extension', icon: Gem, platform: 'LinKZ', href: '/dashboard/gemini-extension' },
    { name: 'Fan Engagement', icon: Heart, platform: 'LinKZ', href: '/dashboard/engagement' },
    { name: 'Touring Hotspots', icon: Map, platform: 'LinKZ', href: '/dashboard/touring' },
    { name: 'Collaboration Discovery', icon: Users, platform: 'LinKZ', href: '/dashboard/collaborations' },
    { name: 'DreamTrack Video', icon: Film, platform: 'LinKZ', href: '/dashboard/dreamtrack' },
    { name: 'Native UI', icon: Smartphone, platform: 'LinKZ', href: '/dashboard/native' },
];


const mockGeminiSuggestions = [
    "Optimize 'Orion's Belt' bass for car speakers.",
    "Target 'Spatial Audio' compatible playlists.",
    "Generate social media snippets for the drop.",
];


// --- INDIVIDUAL UI LEGO BLOCKS ---

// Active Project Card Component
const ActiveProjectCard = ({ project }: { project: typeof mockProject }) => (
    <div className="bg-slate-800/50 border border-purple-500/20 rounded-2xl p-6 shadow-2xl shadow-purple-900/10 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300">
        <div className="flex flex-col sm:flex-row gap-6">
            <img src={project.artwork} alt="Artwork" className="w-24 h-24 rounded-lg flex-shrink-0" />
            <div className="flex-grow">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="text-sm text-purple-400 font-semibold">ACTIVE PROJECT</span>
                        <h3 className="text-2xl font-bold text-white mt-1">{project.title}</h3>
                        <p className="text-slate-400 text-sm mt-1">{project.description}</p>
                    </div>
                    <button className="p-2 text-slate-400 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    </button>
                </div>
                <div className="mt-4">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-slate-300">{project.status}</span>
                        <span className="text-sm font-bold text-purple-300">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2.5">
                        <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2.5 rounded-full" style={{ width: `${project.progress}%` }}></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

// Gemini Insights Card Component
const GeminiInsightsCard = ({ insights }: { insights: typeof mockGeminiInsights }) => {
    const circumference = 2 * Math.PI * 45; // 2 * pi * r (radius is 45 for a 100x100 viewbox with 5 stroke-width)
    const offset = circumference - (insights.confidence / 100) * circumference;

    return (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-lg backdrop-blur-sm h-full flex flex-col justify-between">
            <div>
                <div className="flex justify-between items-center">
                    <h4 className="font-bold text-white">Gemini Insights</h4>
                    <CheckCircle className="text-green-400" size={20} />
                </div>
                <p className="text-lg text-purple-300 font-medium mt-2">{insights.sentiment}</p>
            </div>
            <div className="relative flex justify-center items-center my-4">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="5" className="text-slate-700" fill="transparent" />
                    <circle
                        cx="50" cy="50" r="45"
                        stroke="url(#progressGradient)"
                        strokeWidth="5"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-in-out"
                    />
                    <defs>
                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#34D399" />
                        </linearGradient>
                    </defs>
                </svg>
                <span className="absolute text-3xl font-bold text-white">{insights.confidence}%</span>
            </div>
            <div className="text-center">
                <p className="text-xs text-slate-400">
                    <span className="text-green-400 font-bold">✓</span> Explicit Content: {insights.explicit ? 'Detected' : 'None Detected'}
                </p>
            </div>
        </div>
    );
};

// Lyric Analyzer Card Component
const LyricAnalyzerCard = ({ lyrics }: { lyrics: string }) => (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-lg backdrop-blur-sm h-full flex flex-col">
        <div className="flex justify-between items-center">
            <h4 className="font-bold text-white">AI Lyric & Sentiment Analyzer</h4>
            <button className="p-2 text-slate-400 hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            </button>
        </div>
        <div className="my-4 p-4 bg-slate-900/50 rounded-lg text-slate-300 text-sm whitespace-pre-wrap font-mono flex-grow">
            {lyrics}
        </div>
        <div className="relative mb-4">
            <input
              type="text"
              readOnly
              value="Nergroet (Nectronic / Ambient (Generated))"
              className="w-full bg-slate-900/50 border border-green-500/50 rounded-lg py-2 pl-4 pr-10 text-green-300 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
             <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400" size={16}/>
        </div>
        <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200">
            <Mic size={18} />
            <span>Analyze Lyrics</span>
        </button>
    </div>
);

// Audio Analysis Card Component
const AudioAnalysisCard = () => (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 shadow-lg backdrop-blur-sm h-full flex flex-col items-center justify-center text-center">
        <h4 className="font-bold text-white mb-2">Audio Expert & Analysis</h4>
         <div className="w-32 h-32 rounded-full bg-purple-500/10 flex items-center justify-center my-4">
            <div className="w-24 h-24 rounded-full bg-purple-500/20 flex items-center justify-center animate-pulse">
                <Music className="w-10 h-10 text-purple-300" />
            </div>
        </div>
        <Link href="/dashboard/upload" className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 mb-2">
            <FileUp size={18} />
            <span>Upload FLAC/WAV</span>
        </Link>
        <p className="text-xs text-slate-400">Describe your track, e.g., "futuristic ambient techno."</p>
    </div>
);

// AI Tool Catalog Card
const AIToolCard = ({ tool }: { tool: { name: string; icon: React.ElementType; platform: string; href: string } }) => (
    <Link href={tool.href} className="block">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center gap-4 hover:bg-slate-700/50 transition-colors duration-200">
            <div className="p-2 bg-slate-700 rounded-md">
                <tool.icon className="w-6 h-6 text-purple-400" />
            </div>
            <div>
                <h5 className="font-semibold text-white text-sm">{tool.name}</h5>
                <p className="text-xs text-slate-400">{tool.platform}</p>
            </div>
        </div>
    </Link>
);


// Main App Component - The "Generative UI Engine" Simulator
export default function GeminiUIPage() {
    return (
        <div className="text-white font-sans antialiased -m-4 sm:-m-6 lg:-m-8">
            {/* Background Gradient */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-900/50 opacity-50 z-[-1]"></div>
            <div className="absolute top-[-20%] left-[-20%] w-96 h-96 bg-purple-900/30 rounded-full filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-[-20%] right-[-20%] w-96 h-96 bg-indigo-900/30 rounded-full filter blur-3xl animate-pulse delay-1000"></div>

            <div className="relative p-4 md:p-8">
                <div className="space-y-8">
                    
                    {/* Section: Active Project */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 text-purple-300 tracking-wide">Project Hub</h2>
                        <ActiveProjectCard project={mockProject} />
                    </section>

                    {/* Section: Gemini Powered Lego Blocks Grid */}
                    <section>
                         <h2 className="text-2xl font-bold mb-4 text-purple-300 tracking-wide">AI Analysis Dashboard</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-1">
                                <AudioAnalysisCard />
                            </div>
                            <div className="lg:col-span-1">
                                <LyricAnalyzerCard lyrics={mockLyrics} />
                            </div>
                            <div className="lg:col-span-1">
                                <GeminiInsightsCard insights={mockGeminiInsights} />
                            </div>
                        </div>
                    </section>
                    
                    {/* Section: AI Tools and Suggestions */}
                    <section>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h2 className="text-2xl font-bold mb-4 text-purple-300 tracking-wide">AI Tool Catalog</h2>
                                <div className="space-y-4">
                                    {allAiTools.map((tool, index) => <AIToolCard key={index} tool={tool} />)}
                                </div>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-4 text-purple-300 tracking-wide">Gemini Suggestions</h2>
                                <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 space-y-4">
                                    {mockGeminiSuggestions.map((suggestion, index) => (
                                        <div key={index} className="flex items-start gap-3 text-slate-300">
                                            <Lightbulb className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                                            <p>{suggestion}</p>
                                        </div>
                                    ))}
                                     <button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200">
                                        <BotMessageSquare size={18} />
                                        <span>Ask Gemini</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
