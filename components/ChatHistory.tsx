
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';

interface ChatHistoryProps {
  messages: Message[];
  onFeedback: (messageId: number, feedback: 'up' | 'down') => void;
  onFeedbackComment: (messageId: number, comment: string) => void;
  userImage: string | null;
  isSpeaking: boolean;
  onStopSpeech: () => void;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({ messages, onFeedback, onFeedbackComment, userImage, isSpeaking, onStopSpeech }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="space-y-6">
      {messages.map((message, index) => (
        <MessageBubble
          key={message.id}
          message={message}
          onFeedback={onFeedback}
          onFeedbackComment={onFeedbackComment}
          userImage={userImage}
          isSpeaking={isSpeaking}
          onStopSpeech={onStopSpeech}
          isLastMessage={index === messages.length - 1}
        />
      ))}
      <div ref={endOfMessagesRef} />
    </div>
  );
};
