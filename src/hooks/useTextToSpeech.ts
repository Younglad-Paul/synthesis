'use client';

import { useState, useEffect, useCallback } from 'react';

interface Voice {
  name: string;
  lang: string;
  default?: boolean;
}

interface SpeechSettings {
  rate: number;
  pitch: number;
  volume: number;
  voice: string;
}

export const useTextToSpeech = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [settings, setSettings] = useState<SpeechSettings>({
    rate: 1,
    pitch: 1.0,
    volume: 1,
    voice: '',
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      loadVoices();
      
      // Some browsers load voices asynchronously
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const loadVoices = useCallback(() => {
    const availableVoices = speechSynthesis.getVoices();
    const voiceList = availableVoices.map(voice => ({
      name: voice.name,
      lang: voice.lang,
      default: voice.default,
    }));
    setVoices(voiceList);
    
    // Always try to set Microsoft George as default if available
    if (voiceList.length > 0) {
      // Try to find Microsoft George UK first (more flexible search)
      const microsoftGeorge = voiceList.find(v => 
        v.name.toLowerCase().includes('george') && 
        (v.lang.toLowerCase().includes('uk') || v.lang.toLowerCase().includes('gb'))
      );
      
      if (microsoftGeorge) {
        setSettings(prev => ({ ...prev, voice: microsoftGeorge.name }));
      } else if (!settings.voice) {
        // Fallback to system default or first voice
        const defaultVoice = voiceList.find(v => v.default) || voiceList[0];
        setSettings(prev => ({ ...prev, voice: defaultVoice.name }));
      }
    }
  }, [settings.voice]);

  const speak = useCallback((text: string) => {
    if (!isSupported || !text.trim()) return;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Apply settings
    utterance.rate = settings.rate;
    utterance.pitch = settings.pitch;
    utterance.volume = settings.volume;
    
    // Set voice
    if (settings.voice) {
      const selectedVoice = speechSynthesis.getVoices().find(
        voice => voice.name === settings.voice
      );
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    // Event handlers
    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    speechSynthesis.speak(utterance);
  }, [isSupported, settings]);

  const pause = useCallback(() => {
    if (isSpeaking && !isPaused) {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSpeaking, isPaused]);

  const resume = useCallback(() => {
    if (isSpeaking && isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isSpeaking, isPaused]);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<SpeechSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    voices,
    settings,
    speak,
    pause,
    resume,
    stop,
    updateSettings,
  };
};
