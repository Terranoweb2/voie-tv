/**
 * Voice Service - Secure client-side voice operations
 * All API calls go through our secure backend routes
 */

const SILENCE_THRESHOLD = 1500; // Reduced to 1.5 seconds for faster response
const SOUND_THRESHOLD = 15; // Increased to filter background noise
const CHECK_INTERVAL = 100;
const MIN_SPEECH_DURATION = 500; // Minimum duration to consider as actual speech

export class VoiceService {
  private audioContext: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private isRecording = false;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private analyser: AnalyserNode | null = null;
  private silenceDetectionInterval: NodeJS.Timeout | null = null;
  private mediaStream: MediaStream | null = null;
  private maxRecordingTimeout: NodeJS.Timeout | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  /**
   * Speak text using OpenAI TTS via our secure API route
   */
  async speak(text: string, options?: { voice?: string; speed?: number }): Promise<void> {
    try {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio = null;
      }

      // Call our secure API route instead of OpenAI directly
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: options?.voice || 'nova',
          speed: options?.speed || 1.0,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `TTS API error: ${response.statusText}`);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      return new Promise((resolve, reject) => {
        const audio = new Audio(audioUrl);
        this.currentAudio = audio;

        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          this.currentAudio = null;
          resolve();
        };

        audio.onerror = (error) => {
          URL.revokeObjectURL(audioUrl);
          this.currentAudio = null;
          reject(error);
        };

        audio.play().catch(reject);
      });
    } catch (error) {
      console.error('TTS error:', error);
      throw error;
    }
  }

  stopSpeaking(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  private detectSilence(
    stream: MediaStream,
    onSilenceDetected: () => void,
    onCountdownUpdate?: (secondsRemaining: number) => void
  ): void {
    if (!this.audioContext) return;

    const source = this.audioContext.createMediaStreamSource(stream);
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    source.connect(this.analyser);

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let lastSoundTime = Date.now();
    let hasDetectedSound = false;
    let lastCountdownValue = -1;
    let firstSoundTime = 0;
    let consecutiveSoundFrames = 0;
    const REQUIRED_SOUND_FRAMES = 5; // Need 5 consecutive frames to confirm speech

    this.silenceDetectionInterval = setInterval(() => {
      if (!this.analyser || !this.isRecording) return;

      this.analyser.getByteTimeDomainData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        const value = Math.abs(dataArray[i] - 128);
        sum += value;
      }
      const average = sum / bufferLength;

      // Improved noise filtering: require consecutive frames above threshold
      if (average > SOUND_THRESHOLD) {
        consecutiveSoundFrames++;

        // Only consider as speech if we have enough consecutive frames
        if (consecutiveSoundFrames >= REQUIRED_SOUND_FRAMES) {
          if (!hasDetectedSound) {
            firstSoundTime = Date.now();
            hasDetectedSound = true;
          }
          lastSoundTime = Date.now();
          lastCountdownValue = -1;
          onCountdownUpdate?.(0);
        }
      } else {
        consecutiveSoundFrames = 0;

        if (hasDetectedSound) {
          const speechDuration = Date.now() - firstSoundTime;

          // Only process if speech was long enough (filters out short noises)
          if (speechDuration >= MIN_SPEECH_DURATION) {
            const silenceDuration = Date.now() - lastSoundTime;
            const secondsRemaining = Math.ceil((SILENCE_THRESHOLD - silenceDuration) / 1000);

            if (secondsRemaining !== lastCountdownValue && secondsRemaining > 0 && secondsRemaining <= 2) {
              lastCountdownValue = secondsRemaining;
              onCountdownUpdate?.(secondsRemaining);
            }

            if (silenceDuration >= SILENCE_THRESHOLD) {
              this.cleanupSilenceDetection();
              onSilenceDetected();
            }
          }
        }
      }
    }, CHECK_INTERVAL);
  }

  private cleanupSilenceDetection(): void {
    if (this.silenceDetectionInterval) {
      clearInterval(this.silenceDetectionInterval);
      this.silenceDetectionInterval = null;
    }
    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }
  }

  /**
   * Start listening and transcribe using Whisper via our secure API route
   */
  async startListening(
    onResult: (transcript: string) => void,
    onError?: (error: any) => void,
    onCountdownUpdate?: (secondsRemaining: number) => void
  ): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          // Advanced noise suppression for better voice isolation
          sampleRate: 48000,
          channelCount: 1, // Mono for better voice focus
        }
      });

      this.mediaStream = stream;
      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = async () => {
        // Clear timeout if recording stops
        if (this.maxRecordingTimeout) {
          clearTimeout(this.maxRecordingTimeout);
          this.maxRecordingTimeout = null;
        }

        try {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });

          // Call our secure API route instead of OpenAI directly
          const formData = new FormData();
          formData.append('file', audioBlob, 'audio.webm');
          formData.append('language', 'fr');

          const response = await fetch('/api/voice/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Transcription error: ${response.statusText}`);
          }

          const result = await response.json();
          onResult(result.text);
        } catch (error) {
          console.error('Transcription error:', error);
          onError?.(error);
        } finally {
          this.cleanup();
        }
      };

      this.detectSilence(stream, () => {
        if (this.mediaRecorder && this.isRecording) {
          this.mediaRecorder.stop();
        }
      }, onCountdownUpdate);

      // Safety timeout: force stop after 30 seconds
      this.maxRecordingTimeout = setTimeout(() => {
        console.warn('⏱️ Max recording time reached - forcing stop');
        if (this.mediaRecorder && this.isRecording) {
          this.mediaRecorder.stop();
        }
      }, 30000);

      this.mediaRecorder.start();
      this.isRecording = true;
    } catch (error) {
      console.error('Microphone access error:', error);
      onError?.(error);
      this.cleanup();
    }
  }

  stopListening(): void {
    this.cleanupSilenceDetection();

    // Clear max recording timeout
    if (this.maxRecordingTimeout) {
      clearTimeout(this.maxRecordingTimeout);
      this.maxRecordingTimeout = null;
    }

    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
    }
  }

  private cleanup(): void {
    this.isRecording = false;
    this.cleanupSilenceDetection();

    // Clear max recording timeout
    if (this.maxRecordingTimeout) {
      clearTimeout(this.maxRecordingTimeout);
      this.maxRecordingTimeout = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    this.audioChunks = [];
  }

  isCurrentlyListening(): boolean {
    return this.isRecording;
  }

  isSpeechSynthesisSupported(): boolean {
    return typeof window !== 'undefined';
  }

  isSpeechRecognitionSupported(): boolean {
    return typeof window !== 'undefined' &&
           !!navigator.mediaDevices &&
           !!navigator.mediaDevices.getUserMedia;
  }

  getAvailableVoices(): string[] {
    return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
  }
}

export const voiceService = new VoiceService();
