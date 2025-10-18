
import React, { useState, useEffect, useRef } from 'react';
import { PlayIcon, PauseIcon, DownloadIcon, RefreshIcon } from './Icons';
import { bufferToWav } from '../utils/audioUtils';

interface PodcastPlayerProps {
  script: string;
  audioBuffer: AudioBuffer | null;
  onReset: () => void;
}

const PodcastPlayer: React.FC<PodcastPlayerProps> = ({ script, audioBuffer, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (audioBuffer) {
      const wavBlob = bufferToWav(audioBuffer);
      const url = URL.createObjectURL(wavBlob);
      setDownloadUrl(url);

      return () => {
        if(url) URL.revokeObjectURL(url);
      };
    }
  }, [audioBuffer]);
  
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    return () => {
      sourceRef.current?.stop();
      audioContextRef.current?.close();
    }
  }, []);

  const togglePlayPause = () => {
    if (!audioBuffer || !audioContextRef.current) return;

    if (isPlaying) {
      sourceRef.current?.stop();
      setIsPlaying(false);
    } else {
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        setIsPlaying(false);
      };
      source.start();
      sourceRef.current = source;
      setIsPlaying(true);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-sky-400 text-center">AI-Generated Podcast</h2>
      
      <div className="bg-gray-900 p-6 rounded-lg shadow-inner flex flex-col md:flex-row items-center gap-6">
        <button
          onClick={togglePlayPause}
          disabled={!audioBuffer}
          className="p-4 bg-sky-600 rounded-full text-white hover:bg-sky-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-sky-500"
        >
          {isPlaying ? <PauseIcon className="w-8 h-8"/> : <PlayIcon className="w-8 h-8"/>}
        </button>
        <div className="text-center md:text-left">
            <p className="text-lg font-semibold">Play Generated Podcast</p>
            <p className="text-sm text-gray-400">Listen to the AI-generated audio</p>
        </div>
      </div>
      
      <div className="bg-gray-800 p-6 rounded-lg max-h-96 overflow-y-auto border border-gray-700">
        <h3 className="text-xl font-semibold mb-4 text-gray-300">Podcast Script</h3>
        <div className="prose prose-invert prose-p:text-gray-300 whitespace-pre-wrap font-mono text-sm">
          {script}
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 mt-6">
        {downloadUrl && (
          <a
            href={downloadUrl}
            download="podcast.wav"
            className="flex-1 flex items-center justify-center gap-2 text-center bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors duration-200"
          >
            <DownloadIcon className="w-5 h-5" />
            Download Audio (.wav)
          </a>
        )}
        <button
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 text-center bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-700 transition-colors duration-200"
        >
            <RefreshIcon className="w-5 h-5" />
            Generate Another
        </button>
      </div>
    </div>
  );
};

export default PodcastPlayer;
