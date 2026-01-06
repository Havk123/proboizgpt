
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, GenerateContentResponse, Content, FunctionDeclaration, Type, Chat, Part } from '@google/genai';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { ChatHistory } from './components/ChatHistory';
import { InputBar } from './components/InputBar';
import { SettingsPanel } from './components/SettingsPanel';
import { VoiceAnimation } from './components/VoiceAnimation';
import { HomeView } from './components/HomeView';
import { Message, Personality, VoiceOption, Status, PERSONALITIES, Verbosity, ActiveTools, AspectRatio, FeatureFlags, UserMemoryItem, RecognitionStep } from './types';
import { SYSTEM_INSTRUCTIONS } from './constants';
import { fileToBase64 } from './utils/file';
import { LoadingScreen } from './components/LoadingScreen';
import { PasswordScreen } from './components/PasswordScreen';
import { CameraOverlay } from './components/CameraOverlay';
import { SystemNotificationContainer } from './components/SystemNotificationContainer';
import { LiveOverlay } from './components/LiveOverlay';
import { EdgeLighting } from './components/EdgeLighting';

interface SpeechRecognitionError extends Event {
  error: string;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionError) => void) | null;
  onresult: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface Notification {
  id: number;
  message: string;
  icon: string;
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [status, setStatus] = useState<Status>(Status.Idle);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [isImageMode, setIsImageMode] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'user' | 'environment'>('user');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isLiveModeOpen, setIsLiveModeOpen] = useState<boolean>(false);
  const [isEdgeLightingVisible, setIsEdgeLightingVisible] = useState(false);
  const [recognitionStep, setRecognitionStep] = useState<RecognitionStep>('none');
  
  // --- Persisted State ---
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('progpt-theme') as 'dark' | 'light') || 'dark'
  );
  
  // Tool Modes
  const [activeTools, setActiveTools] = useState<ActiveTools>(() => {
    const saved = localStorage.getItem('progpt-activeTools');
    return saved ? JSON.parse(saved) : {
      webSearch: false,
      thinking: false,
      deepResearch: false,
      shopping: false,
      study: false,
      quiz: false,
      deviceControl: false,
    };
  });

  const [personality, setPersonality] = useState<Personality>(() => {
    const savedId = localStorage.getItem('progpt-personalityId');
    return PERSONALITIES.find(p => p.id === savedId) || PERSONALITIES[0];
  });
  const [verbosity, setVerbosity] = useState<Verbosity>(
    () => (localStorage.getItem('progpt-verbosity') as Verbosity) || 'normal'
  );
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('progpt-userName') || 'Sir');
  const [aiName, setAiName] = useState<string>(() => localStorage.getItem('progpt-aiName') || '');
  const [voiceGenderPreference, setVoiceGenderPreference] = useState<'any' | 'male' | 'female'>(
    () => (localStorage.getItem('progpt-voiceGender') as 'any' | 'male' | 'female') || 'any'
  );
  const [userImage, setUserImage] = useState<string | null>(() => localStorage.getItem('progpt-userImage'));
  const [isAnimationEnabled, setIsAnimationEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('progpt-isAnimationEnabled');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption | null>(null);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>(() => {
    const saved = localStorage.getItem('progpt-featureFlags');
    return saved ? JSON.parse(saved) : {
      deviceControl: true,
      webSearch: true,
      imageGeneration: true,
      wakeWordDetection: false,
    };
  });
  const [userMemory, setUserMemory] = useState<UserMemoryItem[]>(() => {
    const saved = localStorage.getItem('progpt-userMemory');
    return saved ? JSON.parse(saved) : [];
  });
  // --- End Persisted State ---

  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const aiRef = useRef<GoogleGenAI | null>(null);
  const commandRecognitionRef = useRef<SpeechRecognition | null>(null);
  const wakeWordRecognitionRef = useRef<SpeechRecognition | null>(null);
  const shouldListenForWakeWord = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isInitialLoad = useRef<boolean>(true);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);
  
  // Save effects
  useEffect(() => { localStorage.setItem('progpt-theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('progpt-activeTools', JSON.stringify(activeTools)); }, [activeTools]);
  useEffect(() => { localStorage.setItem('progpt-personalityId', personality.id); }, [personality]);
  useEffect(() => { localStorage.setItem('progpt-verbosity', verbosity); }, [verbosity]);
  useEffect(() => { localStorage.setItem('progpt-userName', userName); }, [userName]);
  useEffect(() => { localStorage.setItem('progpt-aiName', aiName); }, [aiName]);
  useEffect(() => { localStorage.setItem('progpt-voiceGender', voiceGenderPreference); }, [voiceGenderPreference]);
  useEffect(() => {
    if (userImage) localStorage.setItem('progpt-userImage', userImage);
    else localStorage.removeItem('progpt-userImage');
  }, [userImage]);
  useEffect(() => { localStorage.setItem('progpt-isAnimationEnabled', JSON.stringify(isAnimationEnabled)); }, [isAnimationEnabled]);
  useEffect(() => {
    if (selectedVoice) localStorage.setItem('progpt-selectedVoiceName', selectedVoice.name);
  }, [selectedVoice]);
  useEffect(() => {
    localStorage.setItem('progpt-featureFlags', JSON.stringify(featureFlags));
  }, [featureFlags]);
  useEffect(() => {
    localStorage.setItem('progpt-userMemory', JSON.stringify(userMemory));
  }, [userMemory]);


  const addNotification = (message: string, icon: string) => {
    const newNotif = { id: Date.now(), message, icon };
    setNotifications(prev => [...prev, newNotif]);
  };

  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleAnimationToggle = () => setIsAnimationEnabled(prev => !prev);
  const handleFeatureFlagsChange = (flags: Partial<FeatureFlags>) => {
    setFeatureFlags(prev => ({ ...prev, ...flags }));
  };

  const handleAddMemory = () => {
    setUserMemory(prev => [...prev, {id: Date.now().toString(), key: '', value: ''}]);
  };
  const handleUpdateMemory = (id: string, key: string, value: string) => {
    setUserMemory(prev => prev.map(item => item.id === id ? {...item, key, value} : item));
  };
  const handleDeleteMemory = (id: string) => {
    setUserMemory(prev => prev.filter(item => item.id !== id));
  };

  const getAvailableVoices = useCallback(() => {
    const availableVoices = window.speechSynthesis.getVoices();
    if (availableVoices.length === 0) return;
    const voiceOptions = availableVoices
      .filter(voice => voice.lang.startsWith('en'))
      .map(voice => ({ name: voice.name, voice: voice }));
    setVoices(voiceOptions);
  }, []);

  const handleUserImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => setUserImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setAttachedFile(e.target.files[0]);
  };

  const handleRemoveFile = () => setAttachedFile(null);

  useEffect(() => {
    const handleOnlineEvent = () => setIsOnline(true);
    const handleOfflineEvent = () => setIsOnline(false);
    window.addEventListener('online', handleOnlineEvent);
    window.addEventListener('offline', handleOfflineEvent);
    return () => {
      window.removeEventListener('online', handleOnlineEvent);
      window.removeEventListener('offline', handleOfflineEvent);
    };
  }, []);

  useEffect(() => {
    if (typeof window.speechSynthesis !== 'undefined') {
      if (voices.length === 0) getAvailableVoices();
      window.speechSynthesis.onvoiceschanged = getAvailableVoices;
    }
  }, [getAvailableVoices, voices.length]);

  useEffect(() => {
    if (voices.length > 0 && !selectedVoice) {
      const savedVoiceName = localStorage.getItem('progpt-selectedVoiceName');
      const savedVoice = voices.find(v => v.name === savedVoiceName);
      
      let filteredVoices = voices;
      if (voiceGenderPreference !== 'any') {
        filteredVoices = voices.filter(v => {
          const lowerName = v.name.toLowerCase();
          if (voiceGenderPreference === 'male') return lowerName.includes('male') || lowerName.includes('guy') || lowerName.includes('david') || lowerName.includes('mark');
          if (voiceGenderPreference === 'female') return lowerName.includes('female') || lowerName.includes('zira') || lowerName.includes('samantha') || lowerName.includes('catherine');
          return true;
        });
      }

      const personalityVoice = filteredVoices.find(v => v.name === personality.voiceName);
      setSelectedVoice(savedVoice || personalityVoice || filteredVoices[0] || voices[0]);
    }
  }, [voices, personality, selectedVoice, voiceGenderPreference]);

  const handlePersonalityChange = (newPersonality: Personality) => {
    setPersonality(newPersonality);
    const newDefaultVoice = voices.find(v => v.name === newPersonality.voiceName) || voices[0] || null;
    setSelectedVoice(newDefaultVoice);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!aiRef.current) aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
    if (isInitialLoad.current) {
      setMessages([]);
      setTimeout(() => setIsLoading(false), 1200);
      isInitialLoad.current = false;
    }
  }, [isAuthenticated]);

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsAiSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (text && selectedVoice?.voice) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selectedVoice.voice;
      utterance.pitch = 1;
      utterance.rate = 1.05;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsAiSpeaking(true);
      utterance.onend = () => setIsAiSpeaking(false);
      utterance.onerror = () => setIsAiSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  }, [selectedVoice]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.sender === 'ai' && status === Status.Idle && !lastMessage.error && lastMessage.speak && lastMessage.text) {
      speak(lastMessage.text);
    }
  }, [messages, status, speak]);

  const getSystemInstruction = () => {
    let instruction = SYSTEM_INSTRUCTIONS[personality.id];
    const finalAiName = aiName || personality.name;
    instruction = instruction
      .replace('{{userName}}', userName || 'the user')
      .replace('{{aiName}}', finalAiName);
    
    if (userMemory.length > 0) {
      const memoryString = userMemory
        .filter(item => item.key && item.value)
        .map(item => `- ${item.key}: ${item.value}`)
        .join('\n');
      instruction += `\n\nCRITICAL USER MEMORY & PREFERENCES:\n${memoryString}`;
    }

    if (activeTools.deepResearch) instruction += '\nPerform deep, exhaustive research...';
    if (activeTools.shopping) instruction += '\nAct as a professional shopping consultant...';
    if (activeTools.study) instruction += '\nAct as a specialized tutor...';
    if (activeTools.quiz) instruction += '\nAct as an examiner...';
    if (featureFlags.deviceControl && activeTools.deviceControl) instruction += '\nYou have access to device controls. When a user asks to open, close, set a timer, change the theme, browse the web, or adjust volume, use the corresponding functions. Announce that you are performing the action before you confirm its completion.';
    
    if (verbosity === 'concise') instruction += ' Keep your responses brief.';
    else if (verbosity === 'detailed') instruction += ' Provide detailed explanations.';
    
    return instruction;
  }

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStatus(Status.Idle);
  };

  const openCamera = () => setIsCameraOpen(true);

  // --- Simulated Device Functions ---
  const executeFunctionCall = (name: string, args: any) => {
    switch (name) {
      case 'open_application':
        addNotification(`Initializing ${args.appName}...`, '🚀');
        return { status: 'success', app: args.appName, action: 'opened' };
      case 'close_application':
        addNotification(`Terminating ${args.appName}...`, '🛑');
        return { status: 'success', app: args.appName, action: 'closed' };
      case 'set_timer':
        addNotification(`Timer "${args.timer_name}" set for ${args.duration_seconds} seconds.`, '⏱️');
        return { status: 'success', timer_name: args.timer_name };
      case 'set_theme':
        if (args.theme_name === 'light' || args.theme_name === 'dark') {
          setTheme(args.theme_name);
          addNotification(`Theme set to ${args.theme_name} mode.`, args.theme_name === 'light' ? '☀️' : '🌙');
          return { status: 'success', theme: args.theme_name };
        }
        return { status: 'error', message: `Theme '${args.theme_name}' not recognized.` };
      case 'browse_web':
        addNotification(`Opening ${args.url}...`, '🌐');
        window.open(args.url, '_blank');
        return { status: 'success', url: args.url };
      case 'set_system_volume':
        addNotification(`System volume set to ${args.level}%.`, '🔊');
        return { status: 'success', volume: args.level };
      default:
        return { status: 'error', message: `Function ${name} not found.` };
    }
  };

  const deviceControlTools: FunctionDeclaration[] = [
    { name: 'open_application', parameters: { type: Type.OBJECT, properties: { appName: { type: Type.STRING, description: 'The name of the application to open, e.g., "Spotify", "Chrome", "WhatsApp".' } }, required: ['appName'] } },
    { name: 'close_application', parameters: { type: Type.OBJECT, properties: { appName: { type: Type.STRING, description: 'The name of the application to close, e.g., "Spotify", "Chrome", "WhatsApp".' } }, required: ['appName'] } },
    { name: 'set_timer', parameters: { type: Type.OBJECT, properties: { duration_seconds: { type: Type.NUMBER, description: 'The duration of the timer in seconds.' }, timer_name: { type: Type.STRING, description: 'A name to identify the timer.' }, }, required: ['duration_seconds', 'timer_name'] } },
    { name: 'set_theme', parameters: { type: Type.OBJECT, properties: { theme_name: { type: Type.STRING, description: "The theme to set for the UI. Can be 'light' or 'dark'." } }, required: ['theme_name'] } },
    { name: 'browse_web', parameters: { type: Type.OBJECT, properties: { url: { type: Type.STRING, description: "The full URL of the website to open in a new tab." } }, required: ['url'] } },
    { name: 'set_system_volume', parameters: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER, description: "The volume level to set, from 0 to 100." } }, required: ['level'] } },
  ];

  const handleStartRecognition = () => {
    setIsSettingsOpen(false);
    setRecognitionStep('asking_user_name');
    setMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'ai',
      text: 'Initializing recognition protocol. To begin, who are you?',
      speak: true,
    }]);
  };

  const handleRecognitionStep = async (text: string) => {
    if (!aiRef.current) return;
    
    const userMessage: Message = { id: Date.now(), text, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setCurrentInput('');
    setStatus(Status.Thinking);

    const thinkingMessageId = Date.now() + 1;
    const placeholderMessage: Message = { id: thinkingMessageId, text: 'Analyzing data...', sender: 'ai', speak: false };
    setMessages(prev => [...prev, placeholderMessage]);

    try {
        if (recognitionStep === 'asking_user_name') {
            const response = await aiRef.current.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Extract the user's full name from this sentence: "${text}"`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: { type: Type.OBJECT, properties: { user_name: { type: Type.STRING } } }
                }
            });

            const result = JSON.parse(response.text);
            const extractedName = result.user_name || text;
            setUserName(extractedName);
            setUserMemory(prev => [...prev.filter(item => item.key !== "My Name"), { id: 'user_name', key: 'My Name', value: extractedName }]);
            setRecognitionStep('asking_family_details');

            const nextMessage: Message = { id: thinkingMessageId, text: `Understood, ${extractedName}. Now, please tell me about your other family members.`, sender: 'ai', speak: true };
            setMessages(prev => prev.map(m => m.id === thinkingMessageId ? nextMessage : m));
        } else if (recognitionStep === 'asking_family_details') {
            const prompt = `Analyze the following text to identify family members and their names. Extract the full name for each role (father, mother, sister, brother). Consolidate aliases (e.g., 'Bobby or Kumarayans'). If a role is not mentioned, leave the field null. User text: "${text}"`;
            const response = await aiRef.current.models.generateContent({
                model: 'gemini-3-pro-preview',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            father_name: { type: Type.STRING, description: "Father's full name." },
                            mother_name: { type: Type.STRING, description: "Mother's full name." },
                            sister_name: { type: Type.STRING, description: "Sister's full name." },
                            brother_name: { type: Type.STRING, description: "Brother's name or aliases." },
                        },
                    },
                }
            });
            const familyData = JSON.parse(response.text);
            const familyMap: { [key: string]: string } = {
                father_name: "Father's Name",
                mother_name: "Mother's Name",
                sister_name: "Sister's Name",
                brother_name: "Brother's Name",
            };
            
            let newMemory: UserMemoryItem[] = [];
            for (const key in familyData) {
                if (familyData[key]) {
                    newMemory.push({ id: key, key: familyMap[key], value: familyData[key] });
                }
            }
            setUserMemory(prev => [...prev.filter(item => !familyMap[item.id]), ...newMemory]);
            setRecognitionStep('none');
            const finalMessage: Message = { id: thinkingMessageId, text: `Recognition files updated. I have saved your family details to my memory bank.`, sender: 'ai', speak: true };
            setMessages(prev => prev.map(m => m.id === thinkingMessageId ? finalMessage : m));
        }
    } catch (e: any) {
        const errorMessage: Message = { id: thinkingMessageId, text: `Error during recognition: ${e.message}`, sender: 'ai', error: true };
        setMessages(prev => prev.map(m => m.id === thinkingMessageId ? errorMessage : m));
        setRecognitionStep('none');
    } finally {
        setStatus(Status.Idle);
    }
  };


  const sendMessage = async (inputMethod: 'text' | 'voice' = 'text', messageText?: string) => {
    const textToSend = messageText !== undefined ? messageText : currentInput;
    if (recognitionStep !== 'none') {
        handleRecognitionStep(textToSend);
        return;
    }
    const fileToProcess = attachedFile;
    const isVisionMode = isImageMode;
    const currentTools = { ...activeTools };

    if ((!textToSend.trim() && !fileToProcess) || !isOnline) return;

    stopSpeech();
    
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Clear UI state
    setCurrentInput('');
    setAttachedFile(null);
    setIsImageMode(false);

    let userMessageAttachment: Message['attachment'] | undefined;
    if (fileToProcess) {
      const base64Data = await fileToBase64(fileToProcess);
      userMessageAttachment = {
        url: URL.createObjectURL(fileToProcess),
        type: fileToProcess.type,
        base64: base64Data,
      };
    }

    const userMessage: Message = { 
      id: Date.now(), 
      text: textToSend, 
      sender: 'user',
      attachment: userMessageAttachment,
    };
    
    let historyMessages: Message[] = [];
    setMessages(prev => {
        historyMessages = prev;
        return [...prev, userMessage];
    });
    
    const thinkingMessageId = Date.now() + 1;
    let placeholderText: string;
    
    if (isVisionMode) {
      setStatus(Status.Generating);
      placeholderText = 'Synthesizing neural visual...';
    } else if (currentTools.webSearch || currentTools.deepResearch || currentTools.shopping) {
      setStatus(Status.Researching);
      placeholderText = 'Accessing global data arrays...';
    } else {
      setStatus(Status.Thinking);
      placeholderText = 'Neural processing active...';
    }
    
    const placeholderMessage: Message = { id: thinkingMessageId, text: placeholderText, sender: 'ai', speak: false };
    setMessages(prev => [...prev, placeholderMessage]);

    try {
      if (!aiRef.current) throw new Error("AI not initialized");
      
      let finalMessage: Partial<Message>;

      if (isVisionMode) {
        if (!featureFlags.imageGeneration) {
           throw new Error("Image generation is currently disabled in settings.");
        }
        const parts: Part[] = [];
        if (userMessage.attachment) {
          parts.push({ inlineData: { data: userMessage.attachment.base64, mimeType: userMessage.attachment.type } });
        }
        parts.push({ text: textToSend || (userMessage.attachment ? "Edit this image as described." : "Generate a unique visual representation.") });

        const response = await aiRef.current.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
            config: { imageConfig: { aspectRatio: aspectRatio } }
        });

        if (controller.signal.aborted) return;

        let imageData: string | undefined;
        let resultText = '';
        response.candidates?.[0]?.content?.parts?.forEach(part => {
            if (part.inlineData) imageData = `data:image/png;base64,${part.inlineData.data}`;
            else if (part.text) resultText += part.text;
        });
        
        finalMessage = {
            text: resultText || (imageData ? 'Visual synthesis complete.' : 'Unable to synthesize visual.'),
            generatedImage: imageData,
            speak: inputMethod === 'voice' && !!resultText,
        };
      } else { // CHAT MODE
        const history: Content[] = historyMessages
            .filter(msg => !msg.error)
            .map(msg => {
                const parts: Part[] = [{ text: msg.text }];
                if (msg.sender === 'user' && msg.attachment) {
                    parts.push({
                        inlineData: {
                            mimeType: msg.attachment.type,
                            data: msg.attachment.base64,
                        }
                    });
                }
                return {
                    role: msg.sender === 'user' ? 'user' : 'model',
                    parts: parts
                };
            });
        
        const toolsApi: any[] = [];
        if (featureFlags.webSearch && (currentTools.webSearch || currentTools.deepResearch || currentTools.shopping)) toolsApi.push({ googleSearch: {} });
        if (featureFlags.deviceControl && currentTools.deviceControl) toolsApi.push({ functionDeclarations: deviceControlTools });
        
        const chat = aiRef.current.chats.create({
          model: personality.model as any,
          config: { systemInstruction: getSystemInstruction(), tools: toolsApi },
          history,
        });

        const partsForApi: Part[] = [];
        if (textToSend) {
            partsForApi.push({ text: textToSend });
        }
        if (userMessage.attachment) {
          partsForApi.push({ inlineData: { mimeType: userMessage.attachment.type, data: userMessage.attachment.base64 } });
        }

        let response = await chat.sendMessage({ message: partsForApi });

        while (response.functionCalls?.length > 0) {
          setStatus(Status.Executing);
          const functionResponseParts: Part[] = [];
          for (const fc of response.functionCalls) {
            const result = executeFunctionCall(fc.name, fc.args);
            functionResponseParts.push({ functionResponse: { name: fc.name, response: result } });
          }
          response = await chat.sendMessage({ message: functionResponseParts });
          setStatus(Status.Thinking);
        }

        finalMessage = {
          text: response.text || "Action complete.",
          speak: inputMethod === 'voice' && !!response.text,
        };
      }
      
      setMessages(prev => prev.map(m => m.id === thinkingMessageId ? { ...placeholderMessage, ...finalMessage } : m));

    } catch (error: any) {
      if (error.name === 'AbortError') return;
      const errorMessage: Message = { id: thinkingMessageId, text: `Protocol Error: ${error.message}`, sender: 'ai', error: true };
      setMessages(prev => prev.map(m => m.id === thinkingMessageId ? errorMessage : m));
    } finally {
      if (!controller.signal.aborted) setStatus(Status.Idle);
      abortControllerRef.current = null;
    }
  };

  const playBeep = useCallback((start = true) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);

    oscillator.frequency.setValueAtTime(start ? 900 : 600, audioContext.currentTime);
    oscillator.type = 'sine';

    oscillator.start(audioContext.currentTime);
    
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.15);
    oscillator.stop(audioContext.currentTime + 0.15);
  }, []);

  const startCommandListener = useCallback(() => {
    stopSpeech();
    playBeep(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onstart = () => setStatus(Status.Listening);
      recognition.onend = () => {
        // Only go to idle if we weren't cancelled to start thinking
        if (status === Status.Listening) {
          setStatus(Status.Idle);
        }
      };
      recognition.onresult = (event) => sendMessage('voice', event.results[0][0].transcript);
      recognition.start();
      commandRecognitionRef.current = recognition;
    }
  }, [stopSpeech, playBeep, status]);

  const stopWakeWordListener = useCallback(() => {
    shouldListenForWakeWord.current = false;
    if (wakeWordRecognitionRef.current) {
        wakeWordRecognitionRef.current.stop();
    }
  }, []);

  const onWakeWordDetected = useCallback(() => {
      stopWakeWordListener();
      setIsEdgeLightingVisible(true);
      setTimeout(() => setIsEdgeLightingVisible(false), 3000);
      if (isAiSpeaking) stopSpeech();
      startCommandListener();
  }, [stopWakeWordListener, isAiSpeaking, stopSpeech, startCommandListener]);

  const startWakeWordListener = useCallback(() => {
    if (!featureFlags.wakeWordDetection || wakeWordRecognitionRef.current || status !== Status.Idle) {
        return;
    }
    shouldListenForWakeWord.current = true;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    wakeWordRecognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
        const transcript = Array.from(event.results).map(r => r[0].transcript).join('').toLowerCase();
        if (transcript.includes('progpt') || transcript.includes('pro gpt')) {
            onWakeWordDetected();
        }
    };
    recognition.onend = () => {
        wakeWordRecognitionRef.current = null;
        if (shouldListenForWakeWord.current && featureFlags.wakeWordDetection) {
            setTimeout(() => startWakeWordListener(), 100);
        }
    };
    recognition.start();
  }, [featureFlags.wakeWordDetection, status, onWakeWordDetected]);

  useEffect(() => {
    if (featureFlags.wakeWordDetection && status === Status.Idle) {
      startWakeWordListener();
    } else {
      stopWakeWordListener();
    }
    return () => {
      stopWakeWordListener();
    };
  }, [featureFlags.wakeWordDetection, status, startWakeWordListener, stopWakeWordListener]);

  const toggleRecording = () => {
    stopWakeWordListener();
    if (status === Status.Listening) {
      commandRecognitionRef.current?.stop();
      playBeep(false);
    } else {
      startCommandListener();
    }
  };

  if (!isAuthenticated) return <PasswordScreen onSuccess={() => setIsAuthenticated(true)} />;
  if (isLoading) return <LoadingScreen />;

  return (
    <div className="bg-background text-text-primary min-h-screen flex flex-col font-sans selection:bg-accent/30 overflow-hidden">
      <EdgeLighting isVisible={isEdgeLightingVisible} />
      <VoiceAnimation isVisible={isAnimationEnabled && status === Status.Listening} />
      <SystemNotificationContainer notifications={notifications} onDismiss={dismissNotification} />
      <CameraOverlay isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={setAttachedFile} initialFacingMode={cameraFacingMode} />
       <LiveOverlay
        isOpen={isLiveModeOpen}
        onClose={() => setIsLiveModeOpen(false)}
        ai={aiRef.current}
        systemInstruction={getSystemInstruction()}
        personalityName={aiName || personality.name}
      />
      <Header status={status} personalityName={aiName || personality.name} onSettingsClick={() => setIsSettingsOpen(true)} userImage={userImage} isSpeaking={isAiSpeaking} />
      
      <main className="flex-1 overflow-y-auto px-4 py-8 md:px-12 scroll-smooth relative">
        {messages.length === 0 ? (
          <HomeView 
            aiName={aiName || personality.name} 
            userName={userName} 
            featureFlags={featureFlags}
            onSuggestionClick={(text, tools) => {
              if (tools) setActiveTools(prev => ({ ...prev, ...tools }));
              if (tools?.isImageMode) setIsImageMode(true);
              sendMessage('text', text);
          }} />
        ) : (
          <ChatHistory messages={messages} onFeedback={() => {}} onFeedbackComment={() => {}} userImage={userImage} isSpeaking={isAiSpeaking} onStopSpeech={stopSpeech} />
        )}
      </main>
      
      <footer className="p-4 md:p-8 bg-gradient-to-t from-background via-background to-transparent sticky bottom-0 z-40">
        <InputBar
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          onSend={() => sendMessage('text')}
          onStop={stopGeneration}
          onMicClick={toggleRecording}
          onCameraClick={openCamera}
          onLiveClick={() => setIsLiveModeOpen(true)}
          cameraFacingMode={cameraFacingMode}
          onToggleCameraMode={() => setCameraFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
          status={status}
          isOnline={isOnline}
          attachedFile={attachedFile}
          onFileChange={handleFileChange}
          onRemoveFile={handleRemoveFile}
  
          isImageMode={isImageMode}
          onToggleImageMode={() => setIsImageMode(!isImageMode)}
          activeTools={activeTools}
          onToggleTool={(tool) => setActiveTools(prev => ({ ...prev, [tool]: !prev[tool] }))}
          aspectRatio={aspectRatio}
          onAspectRatioChange={setAspectRatio}
          featureFlags={featureFlags}
        />
      </footer>
      
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        personalities={PERSONALITIES}
        currentPersonality={personality}
        onPersonalityChange={handlePersonalityChange}
        voices={voices}
        currentVoice={selectedVoice}
        onVoiceChange={setSelectedVoice}
        verbosity={verbosity}
        onVerbosityChange={setVerbosity}
        userName={userName}
        onUserNameChange={setUserName}
        aiName={aiName}
        onAiNameChange={setAiName}
        voiceGender={voiceGenderPreference}
        onVoiceGenderChange={setVoiceGenderPreference}
        userImage={userImage}
        onUserImageChange={handleUserImageChange}
        isAnimationEnabled={isAnimationEnabled}
        onAnimationToggle={handleAnimationToggle}
        featureFlags={featureFlags}
        onFeatureFlagsChange={handleFeatureFlagsChange}
        userMemory={userMemory}
        onAddMemory={handleAddMemory}
        onUpdateMemory={handleUpdateMemory}
        onDeleteMemory={handleDeleteMemory}
        onStartRecognition={handleStartRecognition}
      />
      <Analytics />
    </div>
  );
};

export default App;
