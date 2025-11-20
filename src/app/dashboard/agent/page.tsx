'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, Database, Loader2, Image as ImageIcon, Zap, Shield, TrendingUp, Music, CheckCircle, AlertTriangle, CloudUpload, Radio, Target } from 'lucide-react';

// --- Global Variables (Simulated Firebase/LinkZ IAED Environment) ---
const userId = "LINKZ_USER_001";
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

// --- Utility Function: Convert file to Base64 (for Images only) ---
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]); // Only need the data part
        reader.onerror = error => reject(error);
    });
};

// --- Core API Call Logic ---
const callGeminiApi = async (messages: any[], contextData: any, base64Image: string | null) => {
    // 1. Prepare chat history (excluding the current user turn)
    const chatHistory = messages
        .filter(msg => msg.role !== 'system' && msg.role !== 'user') // Exclude user message being processed
        .map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content.text || msg.content }]
        }));

    // 2. Prepare the user's parts for the current turn (including image if present)
    const userQuery = messages[messages.length - 1].content.text;
    const userParts: any[] = [{ text: userQuery }];
    if (base64Image) {
        userParts.push({
            inlineData: {
                mimeType: 'image/png',
                data: base64Image
            }
        });
    }

    // 3. System instruction establishes the comprehensive IAED persona, including the E2E pipeline.
    const systemInstruction = `
        You are the 'LinkZ IAED Strategic Agent'. Your role is to manage the end-to-end music distribution service: Ingestion, DDEX/SRM Compliance, Synergistic Radar scoring, Auto-Pitch Delivery, and View Monitoring for maximum velocity.
        You integrate Acoustic (Lyria), Linguistic (Gemini LLM), Commercial (AP2), DDEX Rights, and Distribution Status to provide real-time, high-confidence strategic advice.
        Your advice must focus on maximizing the creator's equity ($LINKZ Tokenization) and commanding high liquidity premium.
        
        Current LinkZ Asset Context (END-TO-END OPERATIONAL VECTORS): ${JSON.stringify(contextData)}
        
        When a strategic action is warranted (like an ad buy, platform push, or tokenization) based on a high SynergyScore AND verified DDEX compliance, you MUST start your response with the phrase 'MANDATE_TRIGGER:'. 
        For all other responses, act as an expert technical consultant, focusing on rights integrity, reporting accuracy, and maximizing distribution efficiency.
    `;

    // 4. Construct the final payload
    const payload = {
        contents: [
            ...chatHistory,
            { role: 'user', parts: userParts }
        ],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        tools: [{ "google_search": {} }],
    };

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;

    try {
        let response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API call failed with status: ${response.status}`);
        }

        const result = await response.json();
        const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Error: Could not process request.";
        return generatedText;

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return `[System Error] API connection failed. Details: ${error.message}`;
    }
};

// --- Main Application Component ---
export default function AgentPage() {
    const [messages, setMessages] = useState([
        { role: 'ai', content: { text: "LinkZ IAED E2E Distribution Protocol Ready. Upload Audio/Art and initiate the 'Auto Pitch Delivery' sequence.", isMandate: false } }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Multimodal States
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [base64Image, setBase64Image] = useState<string | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    
    const chatEndRef = useRef<HTMLDivElement>(null);

    // Simulated Context Data (Multimodal Data Fusion Layer including DDEX and E2E Distribution Status)
    const contextData = {
        currentAssetId: "191234567892",
        assetName: audioFile ? audioFile.name : "SYNAPTIC STATIC: Pending Upload",
        SynergyScore: 0.96, // High-Confidence Mission Score
        MultimodalVectors: {
            Acoustic: audioFile 
                ? { Source: audioFile.name, BPM: 130, Key: "C# Minor", LyriaStatus: "Analyzed" }
                : { LyriaStatus: "Pending Upload" },
            Linguistic: { Sentiment: 0.75, TrendingTags: ["#FutureRap", "#glitchwave"], Velocity: "High" },
            Commercial: { Revenue24h: 450.21, TokenSupply: "1M $LINKZ", ROI_T30: "125%" },
            Visual: imageFile ? { Status: "Analyzed" } : { Status: "Pending Upload" },
            DDEXCompliance: {
                RDR: "Verified",
                SRM: "Verified",
                RightsConflicts: 0,
            },
            // NEW: End-to-End Distribution and Monitoring Vectors
            DistributionStatus: audioFile ? "Delivered to DSPs" : "Awaiting Ingestion",
            PitchingAutomation: audioFile ? "Delivered (Target: Editorial Playlists)" : "Pending Synergy Lock",
            ViewMonitoring: audioFile ? "Active (Views: 5,400/hr)" : "Inactive"
        },
    };
    
    // Derived state for quick compliance check in the UI
    const isDDEXCompliant = contextData.MultimodalVectors.DDEXCompliance.RDR === "Verified" && 
                            contextData.MultimodalVectors.DDEXCompliance.SRM === "Verified";

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setBase64Image(await fileToBase64(file));
        }
    };

    const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAudioFile(file);
        }
    };

    const handleRemoveFile = (type: 'image' | 'audio') => {
        if (type === 'image') {
            setImageFile(null);
            setBase64Image(null);
        } else if (type === 'audio') {
            setAudioFile(null);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const userQuery = input.trim();
        if ((!userQuery && !base64Image && !audioFile) || isLoading) return;

        const userMessage = { 
            role: 'user', 
            content: { 
                text: userQuery, 
                image: imageFile?.name,
                audio: audioFile?.name
            } 
        };
        const newMessages: any[] = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        
        setIsLoading(true);

        const aiResponseText = await callGeminiApi(newMessages, contextData, base64Image);

        // --- Intent Mandate Detection (Critical AP2 Protocol Flow) ---
        let responseContent = { text: aiResponseText, isMandate: false };
        if (aiResponseText.startsWith('MANDATE_TRIGGER:')) {
            const cleanText = aiResponseText.replace('MANDATE_TRIGGER:', '').trim();
            // Mandate should only be authorized if Synergy is high AND compliance is met.
            if (isDDEXCompliant) {
                responseContent.text = `**🚨 AP2 Intent Mandate Required (Synergy/Compliance Verified):** \n\n${cleanText}`;
                responseContent.isMandate = true;
            } else {
                 responseContent.text = `**🛑 Mandate Blocked: DDEX Compliance Failure.** The Agent suggests the action, but RDR/SRM compliance must be resolved before autonomous execution. Agent suggested action: ${cleanText}`;
                 // Reset mandate flag to false if compliance fails
                 responseContent.isMandate = false;
            }
        }

        setMessages(prev => [...prev, { role: 'ai', content: responseContent }]);
        setIsLoading(false);
    };

    const MessageBubble = ({ message }: { message: any }) => {
        const isUser = message.role === 'user';
        const content = message.content;
        const classes = isUser
            ? 'bg-cyan-700 text-white self-end rounded-br-none'
            : 'bg-slate-700 text-slate-200 self-start rounded-tl-none';
        
        return (
            <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
                <div className={`max-w-[90%] p-4 rounded-xl shadow-lg transition-all ${classes} ${content.isMandate ? 'border-2 border-red-500 bg-red-800/50' : ''}`}>
                    {isUser && (content.image || content.audio) && (
                        <div className="mb-2 text-sm italic text-slate-300">
                            {content.audio && <span className="flex items-center"><Music className="w-3 h-3 mr-1"/> Audio: {content.audio}</span>}
                            {content.image && <span className="flex items-center"><ImageIcon className="w-3 h-3 mr-1"/> Image: {content.image}</span>}
                        </div>
                    )}
                    <p className="whitespace-pre-wrap">{content.text}</p>
                    {content.isMandate && (
                        <div className="mt-4 p-3 bg-red-900/40 rounded-lg border border-red-700">
                            <h4 className="flex items-center text-lg font-bold text-red-300 mb-2">
                                <Shield className="w-5 h-5 mr-2"/> Non-Repudiable Trust Anchor (AP2)
                            </h4>
                            <p className="text-sm text-red-200 mb-3">This action, based on the high Synergy Score and **Verified DDEX Compliance**, requires cryptographic authorization to execute the capital/rights mandate.</p>
                            <button 
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors text-base shadow-red-900/50 shadow-md"
                                onClick={() => alert("Intent Mandate Authorized! The AP2 Protocol is executing the transaction and creating the Verifiable Credential.")}
                            >
                                <Zap className="inline w-5 h-5 mr-2"/> AUTHORIZE MANDATE NOW
                            </button>
                        </div>
                    )}
                    {!content.isMandate && content.text.includes('DDEX Compliance Failure') && (
                        <div className="mt-4 p-3 bg-yellow-900/40 rounded-lg border border-yellow-700 text-yellow-200 text-sm">
                            **Action Required:** The Agent has flagged a DDEX RDR/SRM issue. Resolve the rights conflict before re-running the strategic brief.
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 text-white p-4 -m-4 sm:-m-6 lg:-m-8">
            {/* Header: Persona and Context */}
            <header className="p-4 border-b border-slate-800 bg-slate-800 rounded-xl mb-4 shadow-xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Sparkles className="text-cyan-400 w-6 h-6"/>
                        <h1 className="text-xl font-extrabold text-slate-100">
                            LinkZ IAED Strategic Agent (E2E)
                        </h1>
                    </div>
                </div>
                {/* Context/Radar Panel: Full Operational Status */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-xs font-medium text-slate-400">
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full"><Database className="w-3 h-3 mr-1 text-green-400"/> Asset: {contextData.assetName.substring(0, 15)}...</span>
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full"><TrendingUp className="w-3 h-3 mr-1 text-red-400"/> Radar Score: {contextData.SynergyScore * 100}%</span>
                    
                    {/* Distribution Status */}
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full">
                        <CloudUpload className="w-3 h-3 mr-1 text-indigo-400"/> Distro: {contextData.MultimodalVectors.DistributionStatus.includes('Delivered') ? 'Live' : 'Pending'}
                    </span>

                    {/* Pitching Status */}
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full">
                        <Target className="w-3 h-3 mr-1 text-pink-400"/> Pitch: {contextData.MultimodalVectors.PitchingAutomation.includes('Delivered') ? 'Auto-Pitched' : 'Pending'}
                    </span>

                    {/* Monitoring Status */}
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full">
                        <Radio className="w-3 h-3 mr-1 text-orange-400"/> Monitoring: {contextData.MultimodalVectors.ViewMonitoring.includes('Active') ? contextData.MultimodalVectors.ViewMonitoring : 'Inactive'}
                    </span>
                    
                    {/* DDEX Compliance Status */}
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full">
                        {isDDEXCompliant 
                            ? <CheckCircle className="w-3 h-3 mr-1 text-green-400"/> 
                            : <AlertTriangle className="w-3 h-3 mr-1 text-yellow-400"/>}
                         DDEX: {isDDEXCompliant ? 'Verified' : 'Conflict'}
                    </span>
                    
                    <span className="flex items-center bg-slate-700 px-3 py-1 rounded-full"><Zap className="w-3 h-3 mr-1 text-yellow-400"/> Execution: Autonomous Ready</span>

                </div>
            </header>
            

            {/* Chat History Area */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4 mb-2 bg-slate-800 rounded-xl shadow-inner">
                {messages.map((msg, index) => (
                    <MessageBubble key={index} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex justify-start mb-4">
                        <div className="bg-slate-700 p-3 rounded-xl rounded-tl-none shadow-lg max-w-[80%] flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                            <p className="text-slate-300">Agent executing E2E strategic analysis...</p>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Bar (Multimodal Ready) */}
            <form onSubmit={handleSend} className="flex space-x-3 p-4 bg-slate-800 rounded-xl shadow-xl">
                
                {/* Audio Upload Button (Lyria Acoustic Ingestion) */}
                <label className={`p-4 rounded-xl transition-all flex items-center justify-center cursor-pointer ${audioFile ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-700 hover:bg-slate-600'}`}>
                    <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                        disabled={isLoading}
                    />
                    {audioFile ? <span className='text-xs font-semibold' onClick={(e) => {e.preventDefault(); handleRemoveFile('audio')}}>Remove Audio</span> : <Music className="w-6 h-6 text-yellow-400" />}
                </label>

                {/* Image Upload Button (Visual/Cover Art Ingestion) */}
                <label className={`p-4 rounded-xl transition-all flex items-center justify-center cursor-pointer ${imageFile ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-700 hover:bg-slate-600'}`}>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={isLoading}
                    />
                    {imageFile ? <span className='text-xs font-semibold' onClick={(e) => {e.preventDefault(); handleRemoveFile('image')}}>Remove Image</span> : <ImageIcon className="w-6 h-6 text-cyan-400" />}
                </label>

                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={"Ask for an E2E report or strategic Mandate recommendation..."}
                    className="flex-1 bg-slate-700 text-white p-4 rounded-xl border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    className={`p-4 rounded-xl transition-all ${
                        isLoading 
                            ? 'bg-slate-600 cursor-not-allowed' 
                            : 'bg-cyan-600 hover:bg-cyan-700'
                    }`}
                    disabled={isLoading || (!input.trim() && !imageFile && !audioFile)}
                >
                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                </button>
            </form>
        </div>
    );
};
