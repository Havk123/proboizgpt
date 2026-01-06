
import React from 'react';
import { Message } from '../types';
import { GroundingCitations } from './GroundingCitations';

interface MessageBubbleProps {
  message: Message;
  onFeedback: (messageId: number, feedback: 'up' | 'down') => void;
  onFeedbackComment: (messageId: number, comment: string) => void;
  userImage: string | null;
  isSpeaking: boolean;
  onStopSpeech: () => void;
  isLastMessage: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, userImage, isSpeaking, onStopSpeech, isLastMessage }) => {
  const isUser = message.sender === 'user';
  const isError = message.error === true;

  if (isUser) {
    return (
      <div className="flex justify-end mb-8 animate-fade-in">
        <div className="max-w-[85%] md:max-w-[70%] flex flex-col items-end">
          <div className="bg-accent text-white rounded-2xl rounded-tr-none px-5 py-3 shadow-xl shadow-accent/10">
             {message.attachment && (
              <img src={message.attachment.url} alt="User attachment" className="rounded-xl mb-2 max-w-full h-auto border border-white/20" />
            )}
            <p className="text-sm leading-relaxed font-medium">{message.text}</p>
          </div>
          <span className="text-[10px] text-text-tertiary font-bold uppercase tracking-widest mt-2 mr-1">MASTER</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-8 animate-fade-in group">
      <div className="max-w-[90%] md:max-w-[80%] flex flex-col items-start">
        <div className={`px-2 py-1 ${isError ? 'text-red-400' : 'text-accent-text'} text-[10px] font-black uppercase tracking-[0.2em] mb-1 flex items-center space-x-2`}>
           <div className={`h-1 w-1 rounded-full ${isError ? 'bg-red-500' : 'bg-accent shadow-[0_0_8px_var(--accent)]'}`}></div>
           <span>{isError ? 'SYSTEM ERROR' : message.generatedImage ? 'VISION PROTOCOL' : 'AI RESPONSE'}</span>
           {isSpeaking && isLastMessage && !isError && (
            <button
              onClick={onStopSpeech}
              className="ml-3 p-1.5 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all group"
              title="Stop Speaking"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
        <div className={`w-full rounded-2xl rounded-tl-none px-6 py-4 ${isError ? 'bg-red-950/20 border border-red-500/20 text-red-200' : 'bg-background-secondary border border-border-secondary text-text-primary shadow-2xl'}`}>
          <div className="prose prose-invert prose-sm max-w-none">
            {message.generatedImage && (
              <div className="mb-4 relative group/img">
                <img 
                  src={message.generatedImage} 
                  alt="Generated visual" 
                  className="rounded-xl w-full h-auto border border-border-primary shadow-lg transition-transform hover:scale-[1.01]" 
                />
                <a 
                  href={message.generatedImage} 
                  download="progpt-vision.png"
                  className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md p-2 rounded-lg opacity-0 group-hover/img:opacity-100 transition-opacity border border-white/10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </a>
              </div>
            )}
            <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{message.text || (message.generatedImage ? '' : 'Synchronizing...')}</p>
          </div>
          {message.citations && message.citations.length > 0 && !isError && (
            <div className="mt-4 pt-4 border-t border-border-secondary">
              <GroundingCitations citations={message.citations} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
