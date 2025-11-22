
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
    Send, Sparkles, Database, Loader2, Image as ImageIcon, Zap, Shield, 
    TrendingUp, Music, CheckCircle, AlertTriangle, CloudUpload, 
    Radio, Target, X, Lock, Activity, Globe
} from 'lucide-react';
import { MessageBubble } from '../../../components/message-bubble';

// --- Global Variables ---
const userId = "LINKZ_USER_001"; 
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

// --- Utility: File to Base64 ---
const fileToBase64 = (file: File): Promise<{ data: string; mimeType: string; }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve({
                data: base64String,
                mimeType: file.type
            });
        };
        reader.onerror = error => reject(error);
    });
};

// --- API Interaction Layer ---
const callGeminiApi = async (messages: any[], contextData: any, assets: { image: any; audio: any; }) => {
    // 1. Filter history
    const chatHistory = messages
        .filter(msg => msg.role !== 'system' && msg.role !== 'user')
        .map(msg => ({
            role: 'model',
            parts: [{ text: msg.content.text || msg.content }] 
        }));

    // 2. Construct current user turn
    const lastMessage = messages[messages.length - 1];
    const userParts: any[] = [{ text: lastMessage.content.text }];
    
    // 3. Attach Multimodal Assets (Real Analysis)
    if (assets.image) {
        userParts.push({
            inlineData: {
                mimeType: assets.image.mimeType, 
                data: assets.image.data
            }
        });
    }
    
    if (assets.audio) {
        userParts.push({
            inlineData: {
                mimeType: assets.audio.mimeType,
                data: assets.audio.data
            }
        });
    }

    // 4. System Instruction: The IAED Persona
    const systemInstruction = `
        You are the 'LinkZ IAED Strategic Agent' (v2.0). 
        Your Goal: Maximize creator equity ($LINKZ) via Synergistic Radar scoring and Auto-Pitch Delivery.
        
        CRITICAL CONTEXT:
        You have access to the *real* audio/visual files. If audio is provided, analyze its genre, mood, and production quality to inform your Synergy Score.
        
        CURRENT LIVE RADAR DATA: 
        ${JSON.stringify(contextData)}
        
        PROTOCOL:
        1. Analyze the inputs against the Radar Data.
        2. If the user asks to "run protocol" or "strategize" and the Synergy Score is > 0.90 (or the audio quality is high), you MUST issue a Mandate.
        3. To issue a mandate, start your response with: "MANDATE_TRIGGER: <Short Action Name>".
        4. Otherwise, provide expert technical consultation on rights and distribution.
        
        Tone: High-velocity, fintech-futurist, precise.
    `;

    // 5. Payload Construction
    const payload = {
        contents: [
            ...chatHistory,
            { role: 'user', parts: userParts }
        ],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: {
            temperature: 0.4,
        },
        tools: [{ "google_search": {} }],
    };

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error(`API Status: ${response.status}`);

        const result = await response.json();
        return result.candidates?.[0]?.content?.parts?.[0]?.text || "Error: Protocol stalled.";

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return `[System Failure] Connection severed. Reason: ${error.message}`;
    }
};

// --- Components ---

const StatusPill = ({ icon: Icon, label, value, colorClass, active, animate }: { icon: React.ElementType, label: string, value: string, colorClass: string, active: boolean, animate?: boolean }) => (
    <div className={`
        flex items-center bg-slate-900/80 backdrop-blur border px-3 py-1.5 rounded-full text-[10px] md:text-xs font-medium transition-all duration-500
        ${active ? `border-slate-600 ${colorClass.replace('text-', 'border-').replace('400', '500/30')}` : 'border-slate-800 opacity-60'}
        ${animate ? 'animate-pulse shadow-lg' : ''}
    `}>
        <Icon className={`w-3 h-3 mr-1.5 ${colorClass}`} />
        <span className="text-slate-400 mr-1 hidden sm:inline">{label}:</span>
        <span className={`font-bold ${colorClass} tracking-wide`}>{value}</span>
    </div>
);

const MandateSuccessModal = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-in fade-in-50">
        <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl max-w-md w-full shadow-2xl shadow-cyan-900/50 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50 animate-[scan_2s_ease-in-out_infinite]"></div>
            
            <div className="p-8 text-center space-y-6">
                <div className="mx-auto w-20 h-20 bg-cyan-900/30 rounded-full flex items-center justify-center border border-cyan-500/50 relative">
                    <div className="absolute inset-0 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin"></div>
                    <CheckCircle className="w-10 h-10 text-cyan-400" />
                </div>
                
                <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight">PROTOCOL EXECUTED</h2>
                    <p className="text-cyan-400 text-sm font-mono mt-1">BLOCK: {Math.floor(Math.random() * 9000000) + 1000000}</p>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4 text-left space-y-3 text-sm border border-slate-700">
                    <div className="flex justify-between">
                        <span className="text-slate-400">Status</span>
                        <span className="text-green-400 font-bold flex items-center"><Globe className="w-3 h-3 mr-1"/> GLOBAL LIVE</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">Synergy Lock</span>
                        <span className="text-cyan-300 font-bold">100.0%</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">AP2 Token</span>
                        <span className="text-indigo-300 font-bold">MINTED</span>
                    </div>
                </div>

                <button 
                    onClick={onClose}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-500/25"
                >
                    ACKNOWLEDGE
                </button>
            </div>
            <style jsx>{`
                @keyframes scan {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </div>
    </div>
);


export default function AgentPage() {
    const [contextData, setContextData] = useState({
        currentAssetId: "LINKZ-19283",
        assetName: "Pending Upload...",
        SynergyScore: 0.72, 
        DistributionStatus: "Offline",
        DDEXCompliance: "Verified",
        PitchingStatus: "Idle"
    });

    const [messages, setMessages] = useState<any[]>([
        { role: 'ai', content: { text: "LinkZ IAED Agent v2.0 Online. \n\nSecure channel established. Upload audio assets for deep-scan analysis and AP2 protocol initialization.", isMandate: false } }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [base64Assets, setBase64Assets] = useState<{ image: { data: string; mimeType: string; } | null, audio: { data: string; mimeType: string; } | null }>({ image: null, audio: null });

    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);


    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'audio') => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const assetData = await fileToBase64(file);
            if (type === 'image') {
                setImageFile(file);
                setBase64Assets(prev => ({ ...prev, image: assetData }));
            } else {
                setAudioFile(file);
                setBase64Assets(prev => ({ ...prev, audio: assetData }));
                setContextData(prev => ({
                    ...prev,
                    assetName: file.name,
                    SynergyScore: 0.85 
                }));
            }
        } catch (err) {
            console.error("Asset processing failed", err);
            alert("Error processing file. Please try a smaller file.");
        }
    };

    const removeFile = (type: 'image' | 'audio') => {
        if (type === 'image') {
            setImageFile(null);
            setBase64Assets(prev => ({ ...prev, image: null }));
        } else {
            setAudioFile(null);
            setBase64Assets(prev => ({ ...prev, audio: null }));
            setContextData(prev => ({ ...prev, assetName: "Pending Upload..." }));
        }
    };

    const executeMandate = () => {
        setShowSuccess(true);
        setContextData(prev => ({
            ...prev,
            SynergyScore: 1.0,
            DistributionStatus: "Live (Global)",
            PitchingStatus: "Active (Editorial)",
        }));
        setMessages(prev => [...prev, {
            role: 'system',
            content: { text: "PROTOCOL EXECUTED: Asset 19283 is now LIVE. Smart Contracts deployed on-chain.", isMandate: false }
        }]);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!input.trim() && !imageFile && !audioFile) || isLoading) return;

        const userText = input.trim() || "Analyze attached assets.";
        const userMessage = { 
            role: 'user', 
            content: { 
                text: userText, 
                image: imageFile?.name,
                audio: audioFile?.name
            } 
        };
        
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const aiResponseText = await callGeminiApi([...messages, userMessage], contextData, base64Assets);

        let responseContent: any = { text: aiResponseText, isMandate: false };
        
        if (aiResponseText.includes('MANDATE_TRIGGER:')) {
            const cleanText = aiResponseText.replace(/MANDATE_TRIGGER:.*(\n|$)/, '').trim();
            const mandateAction = aiResponseText.match(/MANDATE_TRIGGER:(.*?)(\n|$)/)?.[1] || "Execute Protocol";
            
            if (contextData.DDEXCompliance === "Verified") {
                responseContent.text = cleanText || `Strategy Confirmed. Ready to execute: ${mandateAction}`;
                responseContent.isMandate = true;
                responseContent.actionLabel = mandateAction;
            } else {
                 responseContent.text = `**🛑 Mandate Blocked: Compliance Verification Failed.**\n\nThe Agent verified high synergy, but DDEX Rights check returned false.`;
            }
        }

        setMessages(prev => [...prev, { role: 'ai', content: responseContent }]);
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col h-full -m-4 sm:-m-6 lg:-m-8 bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30 overflow-hidden">
            
            {showSuccess && <MandateSuccessModal onClose={() => setShowSuccess(false)} />}
            
            <header className="flex-none bg-slate-900/50 backdrop-blur-md border-b border-slate-800 z-20">
                <div className="max-w-5xl mx-auto p-3 md:p-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                            <div className="bg-cyan-500/10 border border-cyan-500/20 p-2 rounded-xl">
                                <Sparkles className="text-cyan-400 w-5 h-5"/>
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white tracking-tight leading-none">
                                    LinkZ IAED <span className="text-cyan-400 font-mono">Agent</span>
                                </h1>
                                <p className="text-[10px] text-slate-500 font-mono mt-1">V2.0 // REAL-TIME ASSET LINK</p>
                            </div>
                        </div>
                        <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-slate-500 border border-slate-800 px-2 py-1 rounded bg-slate-900">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span>{userId}</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 md:gap-3 overflow-x-auto pb-1 no-scrollbar">
                        <StatusPill 
                            icon={Database} label="Asset" 
                            value={contextData.assetName.length > 15 ? contextData.assetName.substring(0, 12)+'...' : contextData.assetName} 
                            colorClass="text-cyan-400" active={!!audioFile}
                        />
                        <StatusPill 
                            icon={TrendingUp} label="Synergy" 
                            value={`${(contextData.SynergyScore * 100).toFixed(0)}%`} 
                            colorClass={contextData.SynergyScore > 0.9 ? "text-green-400" : "text-yellow-400"} 
                            active={contextData.SynergyScore > 0.8}
                        />
                         <StatusPill 
                            icon={contextData.DistributionStatus.includes('Live') ? Radio : CloudUpload} label="Distro" 
                            value={contextData.DistributionStatus} 
                            colorClass={contextData.DistributionStatus.includes('Live') ? "text-pink-400" : "text-indigo-400"} 
                            active={contextData.DistributionStatus.includes('Live')}
                            animate={contextData.DistributionStatus.includes('Live')}
                        />
                        <StatusPill 
                            icon={Shield} label="DDEX" 
                            value={contextData.DDEXCompliance} 
                            colorClass="text-emerald-400" active={true}
                        />
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-hidden relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
                <div className="absolute inset-0 overflow-y-auto p-4 space-y-6 scroll-smooth custom-scrollbar">
                    <div className="max-w-3xl mx-auto pb-32 pt-4">
                        {messages.map((msg, index) => (
                            <MessageBubble key={index} message={msg} onAuthorize={executeMandate} />
                        ))}
                         {isLoading && (
                            <div className="flex justify-start animate-fade-in-up">
                                <div className="bg-slate-800/80 p-4 rounded-2xl rounded-tl-none shadow-lg max-w-[80%] flex items-center space-x-3 border border-slate-700">
                                    <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                                    <p className="text-slate-300 text-sm">Agent is processing multimodal vectors...</p>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                </div>
            </main>

            <footer className="flex-none bg-slate-950/80 backdrop-blur-sm border-t border-slate-800 z-10">
                <div className="max-w-3xl mx-auto p-3">
                    <form onSubmit={handleSend} className="flex items-center gap-2 md:gap-3">
                        <div className="flex items-center gap-2 md:gap-3">
                            <div className="relative">
                                <input
                                    id="audio-upload" type="file" accept="audio/*"
                                    onChange={(e) => handleFileSelect(e, 'audio')}
                                    className="hidden" disabled={isLoading}
                                />
                                <label 
                                    htmlFor="audio-upload"
                                    aria-label="Upload Audio Asset"
                                    className={`h-12 w-12 md:w-14 rounded-xl flex items-center justify-center cursor-pointer transition-all border ${
                                        audioFile 
                                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-indigo-500/20 shadow-lg' 
                                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-indigo-400'
                                    }`}
                                >
                                    <Music className="w-6 h-6" />
                                </label>
                                {audioFile && (
                                    <button 
                                        type="button"
                                        onClick={() => removeFile('audio')}
                                        className="absolute -top-2 -right-2 bg-slate-900 rounded-full p-1 text-slate-400 hover:text-red-400 border border-slate-700"
                                        aria-label="Remove Audio"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                            <div className="relative">
                                <input
                                    id="image-upload" type="file" accept="image/*"
                                    onChange={(e) => handleFileSelect(e, 'image')}
                                    className="hidden"
                                    disabled={isLoading}
                                />
                                <label 
                                    htmlFor="image-upload"
                                    aria-label="Upload Visual Asset"
                                    className={`h-12 w-12 md:w-14 rounded-xl flex items-center justify-center cursor-pointer transition-all border ${
                                        imageFile 
                                        ? 'bg-pink-600 border-pink-500 text-white shadow-pink-500/20 shadow-lg' 
                                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-pink-400'
                                    }`}
                                >
                                    <ImageIcon className="w-6 h-6" />
                                </label>
                                {imageFile && (
                                    <button 
                                        type="button"
                                        onClick={() => removeFile('image')}
                                        className="absolute -top-2 -right-2 bg-slate-900 rounded-full p-1 text-slate-400 hover:text-red-400 border border-slate-700"
                                        aria-label="Remove Image"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={audioFile || imageFile ? "Add context to attached assets..." : "Query the Strategic Agent..."}
                                disabled={isLoading}
                                className="w-full h-12 rounded-xl bg-slate-800 border border-slate-700 pl-4 pr-14 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                            />
                            <button
                                type="submit"
                                disabled={isLoading || (!input.trim() && !imageFile && !audioFile)}
                                className={`absolute right-1 top-1 h-10 w-12 rounded-lg flex items-center justify-center transition-all ${
                                    isLoading 
                                        ? 'bg-slate-700 text-slate-400 cursor-wait' 
                                        : (!input.trim() && !imageFile && !audioFile)
                                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                                            : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/20 active:scale-95'
                                }`}
                                aria-label="Send Message"
                            >
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                            </button>
                        </div>
                    </form>
                </div>
            </footer>
             <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent; 
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #22d3ee;
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #67e8f9;
                }
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;  
                    scrollbar-width: none;  
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.5s ease-out forwards;
                    opacity: 0;
                    transform: translateY(10px);
                }
                @keyframes fade-in-up {
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
};
