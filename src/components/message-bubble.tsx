
'use client';

import { Shield, Zap, Music, Image as ImageIcon, Lock } from 'lucide-react';
import { type FC } from 'react';

// --- Type Definitions ---
type MessageContent = {
    text: string;
    isMandate: boolean;
    image?: string;
    audio?: string;
    actionLabel?: string;
};

type Message = {
    role: 'user' | 'ai' | 'system';
    content: MessageContent;
};

interface MessageBubbleProps {
    message: Message;
    onAuthorize: () => void;
}

export const MessageBubble: FC<MessageBubbleProps> = ({ message, onAuthorize }) => {
    const { role, content } = message;

    if (role === 'system') {
        return (
            <div className="flex justify-center animate-in fade-in-50">
                <div className="bg-transparent border border-dashed border-slate-700 w-full text-center text-xs font-mono text-slate-500 p-2 rounded-lg">
                    {content.text}
                </div>
            </div>
        )
    }

    const isUser = role === 'user';
    const bubbleClasses = isUser 
        ? 'bg-cyan-900/80 text-white rounded-br-none border border-cyan-700/50'
        : 'bg-slate-800/80 text-slate-200 rounded-tl-none border border-slate-700';

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in-up`}>
            <div className={`
                max-w-[90%] md:max-w-[80%] p-4 rounded-2xl shadow-xl backdrop-blur-sm transition-all
                ${bubbleClasses}
                ${content.isMandate ? 'border-red-500/50 shadow-red-900/20' : ''}
            `}>
                {isUser && (content.image || content.audio) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {content.audio && <span className="flex items-center text-[10px] bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 px-2 py-1 rounded"><Music className="w-3 h-3 mr-1"/> {content.audio}</span>}
                        {content.image && <span className="flex items-center text-[10px] bg-pink-500/20 border border-pink-500/30 text-pink-300 px-2 py-1 rounded"><ImageIcon className="w-3 h-3 mr-1"/> {content.image}</span>}
                    </div>
                )}

                <div className="prose prose-invert prose-sm max-w-none prose-p:my-0">
                    <p className="whitespace-pre-wrap leading-relaxed">{content.text}</p>
                </div>
                
                {content.isMandate && (
                    <div className="mt-4 pt-4 border-t border-red-500/20">
                        <div className="flex items-start space-x-3 mb-3">
                            <div className="p-2 bg-red-500/10 rounded-lg">
                                <Lock className="w-5 h-5 text-red-400"/>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-red-300">Strategic Mandate Triggered</h4>
                                <p className="text-xs text-red-200/70">High Synergy Score confirmed. Authorization required for blockchain commitment.</p>
                            </div>
                        </div>
                        <button 
                            onClick={onAuthorize}
                            className="w-full group relative overflow-hidden bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-red-900/40 flex items-center justify-center"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                            <Zap className="w-4 h-4 mr-2 fill-white"/> 
                            AUTHORIZE: {content.actionLabel || 'Execute Protocol'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
