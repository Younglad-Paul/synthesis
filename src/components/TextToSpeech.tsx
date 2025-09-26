'use client';

import { useState } from 'react';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

export const TextToSpeech = () => {
  const [text, setText] = useState('Hello, this is text to speech! Try typing something here and I will read it aloud.');
  
  const {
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
  } = useTextToSpeech();

  if (!isSupported) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
        <p className="font-medium">Text-to-Speech not supported</p>
        <p className="text-sm mt-1">Your browser doesn't support the Web Speech Synthesis API.</p>
      </div>
    );
  }

  const handleSpeak = () => {
    if (text.trim()) {
      speak(text);
    }
  };

  const handlePauseResume = () => {
    if (isPaused) {
      resume();
    } else {
      pause();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Text-to-Speech</h1>
        <p className="text-gray-600">Convert your text into natural-sounding speech</p>
      </div>

      {/* Text Input */}
      <div className="space-y-4">
        <label htmlFor="text-input" className="block text-sm font-medium text-gray-700">
          Enter text to speak
        </label>
        <textarea
          id="text-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-500"
          placeholder="Type or paste your text here..."
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={handleSpeak}
          disabled={!text.trim() || isSpeaking}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isSpeaking ? 'Speaking...' : 'Speak'}
        </button>

        {isSpeaking && (
          <>
            <button
              onClick={handlePauseResume}
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg font-medium hover:bg-yellow-700 transition-colors"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={stop}
              className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              Stop
            </button>
          </>
        )}
      </div>

      {/* Settings */}
      <div className="bg-gray-50 rounded-lg p-6 space-y-6">
        <h3 className="text-lg font-semibold text-gray-900">Voice Settings</h3>
        
        {/* Voice Selection */}
        <div className="space-y-2">
          <label htmlFor="voice-select" className="block text-sm font-medium text-gray-700">
            Voice
          </label>
          <select
            id="voice-select"
            value={settings.voice}
            onChange={(e) => updateSettings({ voice: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {voices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang}) {voice.default && '• Default'}
              </option>
            ))}
          </select>
        </div>

        {/* Speed, Pitch, Volume Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label htmlFor="rate-slider" className="block text-sm font-medium text-gray-700">
              Speed: {settings.rate.toFixed(1)}x
            </label>
            <input
              id="rate-slider"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={settings.rate}
              onChange={(e) => updateSettings({ rate: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="pitch-slider" className="block text-sm font-medium text-gray-700">
              Pitch: {settings.pitch.toFixed(1)}
            </label>
            <input
              id="pitch-slider"
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={settings.pitch}
              onChange={(e) => updateSettings({ pitch: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="volume-slider" className="block text-sm font-medium text-gray-700">
              Volume: {Math.round(settings.volume * 100)}%
            </label>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.volume}
              onChange={(e) => updateSettings({ volume: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>
        </div>
      </div>

      {/* Status */}
      {isSpeaking && (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 text-blue-600">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">
              {isPaused ? 'Paused' : 'Speaking...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
