
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Mic, 
  Volume2, 
  VolumeX, 
  Loader2, 
  Sparkles,
  Waves,
  Home,
  Trash2,
  Clock,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';
import { voiceService } from '@/lib/voice-service';
import { streamAIResponse } from '@/lib/ai-service';
import { Message } from '@/types/chat';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ThemeToggle } from '@/components/ThemeToggle';

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface VoiceMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export default function VoicePage() {
  const [mounted, setMounted] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('nova');
  const [isSupported, setIsSupported] = useState(false);
  const [visualizerData, setVisualizerData] = useState<number[]>(Array(24).fill(0));
  const [silenceCountdown, setSilenceCountdown] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    setMounted(true);
    setIsSupported(
      voiceService.isSpeechRecognitionSupported() && 
      voiceService.isSpeechSynthesisSupported()
    );
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (voiceState === 'listening' || voiceState === 'speaking') {
      const animate = () => {
        setVisualizerData(prev => 
          prev.map(() => Math.random() * 100)
        );
        animationFrameRef.current = requestAnimationFrame(animate);
      };
      animate();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setVisualizerData(Array(24).fill(0));
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [voiceState]);

  const handleStartListening = async () => {
    if (!isSupported) {
      toast.error('La reconnaissance vocale n\'est pas supportée sur cet appareil');
      return;
    }

    setVoiceState('listening');
    setCurrentTranscript('');
    setSilenceCountdown(0);
    toast.info('🎤 Parlez maintenant... Réponse automatique après 1.5s de silence');

    await voiceService.startListening(
      async (transcript) => {
        setCurrentTranscript(transcript);
        setVoiceState('processing');
        setSilenceCountdown(0);
        
        const userMessage: VoiceMessage = {
          id: `user_${Date.now()}`,
          role: 'user',
          content: transcript,
          timestamp: Date.now(),
        };
        
        setMessages(prev => [...prev, userMessage]);
        toast.success('✅ Message capturé - Génération de la réponse...');

        await processAIResponse([...messages, userMessage]);
      },
      (error) => {
        console.error('Voice recognition error:', error);
        setVoiceState('idle');
        setSilenceCountdown(0);
        toast.error('❌ Erreur de reconnaissance vocale');
      },
      (secondsRemaining) => {
        setSilenceCountdown(secondsRemaining);
      }
    );
  };

  const processAIResponse = async (conversationMessages: VoiceMessage[]) => {
    const chatMessages: Message[] = conversationMessages.map(msg => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp,
    }));

    let fullResponse = '';
    const assistantId = `assistant_${Date.now()}`;

    try {
      // Play a short acknowledgment sound
      const beep = new Audio('data:audio/wav;base64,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');
      beep.volume = 0.3;
      beep.play().catch(() => {});

      // Create placeholder message that will update in real-time
      const assistantMessage: VoiceMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Stream response and update message in real-time
      for await (const chunk of streamAIResponse(chatMessages)) {
        fullResponse += chunk;
        setMessages(prev =>
          prev.map(msg =>
            msg.id === assistantId
              ? { ...msg, content: fullResponse }
              : msg
          )
        );
      }

      // Immediately start speaking without delay
      setVoiceState('speaking');

      await voiceService.speak(fullResponse, { voice: selectedVoice });

      setVoiceState('idle');
    } catch (error) {
      console.error('AI response error:', error);
      setVoiceState('idle');
      toast.error('❌ Erreur lors de la génération de la réponse');
    }
  };

  const handleStopSpeaking = () => {
    voiceService.stopSpeaking();
    setVoiceState('idle');
    toast.info('Lecture arrêtée');
  };

  const handleClearHistory = () => {
    setMessages([]);
    toast.success('Historique effacé');
  };

  const getStateInfo = () => {
    switch (voiceState) {
      case 'listening':
        return {
          title: 'Écoute en cours...',
          subtitle: silenceCountdown > 0 
            ? `Arrêt automatique dans ${silenceCountdown}s` 
            : 'Parlez maintenant',
          gradient: 'from-red-500 via-pink-500 to-rose-500',
          icon: Mic,
          pulse: true,
        };
      case 'processing':
        return {
          title: 'Traitement...',
          subtitle: 'Analyse et génération de la réponse',
          gradient: 'from-blue-500 via-cyan-500 to-teal-500',
          icon: Loader2,
          pulse: false,
        };
      case 'speaking':
        return {
          title: 'Réponse vocale',
          subtitle: 'VOIE TV vous répond',
          gradient: 'from-purple-500 via-violet-500 to-indigo-500',
          icon: Volume2,
          pulse: true,
        };
      default:
        return {
          title: 'Prêt à vous écouter',
          subtitle: 'Appuyez pour commencer',
          gradient: 'from-emerald-500 via-green-500 to-teal-500',
          icon: Sparkles,
          pulse: false,
        };
    }
  };

  const stateInfo = getStateInfo();
  const StateIcon = stateInfo.icon;

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="animate-pulse">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-muted/30 to-background">
        <Card className="p-6 sm:p-8 max-w-md w-full text-center space-y-4 border-2">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-destructive/10 flex items-center justify-center"
          >
            <Volume2 className="h-8 w-8 sm:h-10 sm:w-10 text-destructive" />
          </motion.div>
          <h2 className="text-xl sm:text-2xl font-bold">Fonctionnalité non disponible</h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Votre navigateur ne supporte pas la reconnaissance vocale ou la synthèse vocale.
          </p>
          <Link href="/">
            <Button className="w-full">
              <Home className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-muted/20 to-background">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-1.5 sm:gap-2">
                  <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden xs:inline">Accueil</span>
                </Button>
              </Link>
              <div className="h-5 sm:h-6 w-px bg-border" />
              <h1 className="text-base sm:text-lg md:text-xl font-bold flex items-center gap-1.5 sm:gap-2 truncate">
                <Waves className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                <span className="truncate">Interaction Vocale</span>
              </h1>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                <SelectTrigger className="w-[90px] sm:w-[120px] h-8 sm:h-9 text-xs sm:text-sm">
                  <SelectValue placeholder="Voix" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alloy">Alloy</SelectItem>
                  <SelectItem value="echo">Echo</SelectItem>
                  <SelectItem value="fable">Fable</SelectItem>
                  <SelectItem value="onyx">Onyx</SelectItem>
                  <SelectItem value="nova">Nova</SelectItem>
                  <SelectItem value="shimmer">Shimmer</SelectItem>
                </SelectContent>
              </Select>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4 sm:space-y-6 w-full max-w-2xl"
        >
          <motion.div
            animate={{
              scale: stateInfo.pulse ? [1, 1.03, 1] : 1,
            }}
            transition={{
              duration: 2,
              repeat: stateInfo.pulse ? Infinity : 0,
              ease: "easeInOut",
            }}
            className="relative mx-auto"
            style={{ width: 'min(280px, 70vw)', height: 'min(280px, 70vw)' }}
          >
            <div className={cn(
              "absolute inset-0 rounded-full bg-gradient-to-br shadow-2xl",
              stateInfo.gradient
            )}>
              <div className="absolute inset-0 rounded-full bg-background/10 backdrop-blur-sm" />
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <StateIcon className={cn(
                "text-white relative z-10",
                voiceState === 'processing' && "animate-spin",
                "w-[40%] h-[40%]"
              )} />
            </div>
            
            {stateInfo.pulse && (
              <>
                <motion.div
                  className={cn(
                    "absolute inset-0 rounded-full border-4 border-white/30"
                  )}
                  animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.5, 0, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <motion.div
                  className={cn(
                    "absolute inset-0 rounded-full border-4 border-white/20"
                  )}
                  animate={{
                    scale: [1, 1.25, 1],
                    opacity: [0.3, 0, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                />
              </>
            )}

            {silenceCountdown > 0 && voiceState === 'listening' && (
              <motion.div
                initial={{ scale: 0, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0, y: 20 }}
                className="absolute -bottom-4 sm:-bottom-6 left-1/2 -translate-x-1/2 bg-card/95 backdrop-blur-md px-4 sm:px-6 py-2 sm:py-3 rounded-full border-2 border-primary shadow-xl"
              >
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold">
                  <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-primary animate-pulse" />
                  <span className="text-primary">{silenceCountdown}s</span>
                </div>
              </motion.div>
            )}
          </motion.div>

          <div className="space-y-2 px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {stateInfo.title}
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
              {stateInfo.subtitle}
            </p>
          </div>
        </motion.div>

        <div className="w-full max-w-2xl h-16 sm:h-20 md:h-24 flex items-end justify-center gap-0.5 sm:gap-1 px-4">
          {visualizerData.map((height, index) => (
            <motion.div
              key={index}
              className={cn(
                "w-1 sm:w-1.5 md:w-2 rounded-full bg-gradient-to-t",
                stateInfo.gradient
              )}
              animate={{
                height: `${Math.max(8, height)}%`,
              }}
              transition={{
                duration: 0.15,
                ease: "easeOut",
              }}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-3 sm:gap-4 justify-center px-4">
          {voiceState === 'idle' && (
            <Button
              size="lg"
              onClick={handleStartListening}
              className={cn(
                "gap-2 px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full shadow-lg",
                "bg-gradient-to-r from-emerald-500 to-teal-500",
                "hover:from-emerald-600 hover:to-teal-600",
                "active:scale-95 transition-transform"
              )}
            >
              <Mic className="h-5 w-5 sm:h-6 sm:w-6" />
              <span>Commencer</span>
            </Button>
          )}

          {voiceState === 'listening' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground bg-card/50 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border"
            >
              <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500" />
              <span>Détection automatique activée</span>
            </motion.div>
          )}

          {voiceState === 'speaking' && (
            <Button
              size="lg"
              onClick={handleStopSpeaking}
              variant="destructive"
              className="gap-2 px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full shadow-lg active:scale-95 transition-transform"
            >
              <VolumeX className="h-5 w-5 sm:h-6 sm:w-6" />
              <span>Arrêter</span>
            </Button>
          )}

          {messages.length > 0 && voiceState === 'idle' && (
            <Button
              size="lg"
              onClick={handleClearHistory}
              variant="outline"
              className="gap-2 px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full shadow-lg active:scale-95 transition-transform"
            >
              <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Effacer</span>
            </Button>
          )}
        </div>

        {currentTranscript && voiceState === 'listening' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl w-full px-4"
          >
            <Card className="p-4 sm:p-6 bg-gradient-to-br from-card to-muted/50 border-2 shadow-xl">
              <p className="text-sm sm:text-base md:text-lg text-center leading-relaxed">
                {currentTranscript}
              </p>
            </Card>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {messages.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="border-t bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80 shadow-2xl"
          >
            <div className="container mx-auto px-4 py-4 sm:py-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-sm sm:text-base font-semibold flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span>Historique</span>
                </h3>
                <span className="text-xs sm:text-sm text-muted-foreground bg-muted px-2 sm:px-3 py-1 rounded-full">
                  {messages.length} message{messages.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-2 sm:space-y-3 max-h-48 sm:max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                <AnimatePresence mode="popLayout">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, x: message.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={cn(
                        "flex",
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] sm:max-w-[80%] rounded-2xl px-3 sm:px-4 py-2 sm:py-3 shadow-md",
                          message.role === 'user'
                            ? 'bg-gradient-to-br from-primary to-primary/80 text-primary-foreground'
                            : 'bg-muted border'
                        )}
                      >
                        <p className="text-xs sm:text-sm leading-relaxed break-words">
                          {message.content}
                        </p>
                        <p className={cn(
                          "text-[10px] sm:text-xs mt-1 sm:mt-1.5",
                          message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        )}>
                          {new Date(message.timestamp).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
