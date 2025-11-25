
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { voiceService } from '@/lib/voice-service';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface VoiceControlProps {
  onTranscript: (text: string) => void;
  onSpeakToggle?: (isSpeaking: boolean) => void;
}

export function VoiceControl({ onTranscript, onSpeakToggle }: VoiceControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('nova');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setIsSupported(
      voiceService.isSpeechRecognitionSupported() && 
      voiceService.isSpeechSynthesisSupported()
    );
  }, []);

  const handleStartListening = async () => {
    if (!isSupported) {
      toast.error('La reconnaissance vocale n\'est pas supportée');
      return;
    }

    setIsProcessing(true);
    toast.info('🎤 Enregistrement en cours... Parlez maintenant');

    await voiceService.startListening(
      (transcript) => {
        onTranscript(transcript);
        setIsListening(false);
        setIsProcessing(false);
        toast.success('✅ Message vocal capturé avec succès');
      },
      (error) => {
        console.error('Voice recognition error:', error);
        setIsListening(false);
        setIsProcessing(false);
        toast.error('❌ Erreur de reconnaissance vocale');
      }
    );

    setIsListening(true);
  };

  const handleStopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
    setIsProcessing(false);
    toast.info('Enregistrement arrêté');
  };

  const toggleSpeaking = () => {
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
      onSpeakToggle?.(false);
      toast.info('🔇 Lecture vocale désactivée');
    } else {
      setIsSpeaking(true);
      onSpeakToggle?.(true);
      toast.success('🔊 Lecture vocale activée');
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className="flex gap-2 items-center flex-wrap">
      <Button
        variant={isListening ? "destructive" : "outline"}
        size="sm"
        onClick={isListening ? handleStopListening : handleStartListening}
        disabled={isProcessing && !isListening}
        className={cn(
          "gap-2",
          isListening && "animate-pulse"
        )}
      >
        {isProcessing && !isListening ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Traitement...
          </>
        ) : isListening ? (
          <>
            <MicOff className="h-4 w-4" />
            Arrêter
          </>
        ) : (
          <>
            <Mic className="h-4 w-4" />
            Vocal
          </>
        )}
      </Button>

      <Button
        variant={isSpeaking ? "default" : "outline"}
        size="sm"
        onClick={toggleSpeaking}
        className="gap-2"
      >
        {isSpeaking ? (
          <>
            <Volume2 className="h-4 w-4" />
            Actif
          </>
        ) : (
          <>
            <VolumeX className="h-4 w-4" />
            Muet
          </>
        )}
      </Button>

      {isSpeaking && (
        <Select value={selectedVoice} onValueChange={setSelectedVoice}>
          <SelectTrigger className="w-[120px] h-9">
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
      )}
    </div>
  );
}
