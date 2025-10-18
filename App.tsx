import React, { useState, useCallback } from 'react';
import { ProcessingStatus } from './types';
import { generatePodcastScript, generateSpeech } from './services/geminiService';
import { decode, decodeAudioData } from './utils/audioUtils';
import { extractTextFromPDF } from './utils/pdfUtils';
import FileUpload from './components/FileUpload';
import StatusDisplay from './components/StatusDisplay';
import PodcastPlayer from './components/PodcastPlayer';
import { Header } from './components/Header';
import DemoSection from './components/DemoSection';

function App() {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [podcastScript, setPodcastScript] = useState<string>('');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);

  const resetState = () => {
    setStatus(ProcessingStatus.IDLE);
    setError(null);
    setPodcastScript('');
    setAudioBuffer(null);
  };

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file) return;
    console.log('🚀 [App] Starting file upload process...');
    console.log('📁 [App] File:', file.name);
    
    resetState();
    setStatus(ProcessingStatus.UPLOADING);

    try {
      console.log('📄 [App] Step 1: Extracting text from PDF...');
      const paperContent = await extractTextFromPDF(file);
      console.log('✅ [App] PDF extraction complete!');
      
      if (paperContent.length < 100) {
        console.warn('⚠️ [App] Extracted text too short:', paperContent.length, 'characters');
        throw new Error("The document seems too short or could not be read. Please upload a valid research paper.");
      }
      console.log('✅ [App] PDF content validated, length:', paperContent.length);

      console.log('📝 [App] Step 2: Generating podcast script...');
      setStatus(ProcessingStatus.GENERATING_SCRIPT);
      const script = await generatePodcastScript(paperContent);
      console.log('✅ [App] Script generation complete!');
      setPodcastScript(script);

      console.log('🎙️ [App] Step 3: Generating audio...');
      setStatus(ProcessingStatus.GENERATING_AUDIO);
      const audioContent = await generateSpeech(script);
      console.log('✅ [App] Audio generation complete!');

      console.log('🔊 [App] Step 4: Decoding audio...');
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const decodedBuffer = await decodeAudioData(decode(audioContent), audioContext, 24000, 1);
      console.log('✅ [App] Audio decoded successfully!');
      setAudioBuffer(decodedBuffer);
      
      setStatus(ProcessingStatus.COMPLETE);
      console.log('🎉 [App] All steps complete! Podcast ready!');

    } catch (err: any) {
      console.error('❌ [App] Error in pipeline:', err);
      console.error('❌ [App] Error stack:', err.stack);
      let errorMessage = err.message || 'An unknown error occurred.';
      if (errorMessage.includes('Invalid PDF structure')) {
          errorMessage = 'The uploaded file is not a valid PDF. Please try another file.';
      }
      setError(errorMessage);
      setStatus(ProcessingStatus.ERROR);
    }
  }, []);

  const renderContent = () => {
    switch (status) {
      case ProcessingStatus.IDLE:
      case ProcessingStatus.ERROR:
        return (
          <div className="text-center">
            <DemoSection demoAudioUrl="/demo-podcast.wav" />
            <FileUpload onFileUpload={handleFileUpload} disabled={false} />
            {status === ProcessingStatus.ERROR && (
               <div className="mt-6 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-300">
                <p className="font-bold">Generation Failed</p>
                <p>{error}</p>
                <button
                    onClick={resetState}
                    className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-white transition-colors"
                >
                    Try Again
                </button>
               </div>
            )}
          </div>
        );
      case ProcessingStatus.UPLOADING:
      case ProcessingStatus.GENERATING_SCRIPT:
      case ProcessingStatus.GENERATING_AUDIO:
        return <StatusDisplay status={status} />;
      case ProcessingStatus.COMPLETE:
        return <PodcastPlayer script={podcastScript} audioBuffer={audioBuffer} onReset={resetState} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
      <div className="w-full max-w-4xl">
        <Header />
        <main className="mt-8 bg-gray-800/50 rounded-2xl shadow-2xl p-6 md:p-10 border border-gray-700 backdrop-blur-sm">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;