
import React from 'react';
import { ProcessingStatus } from '../types';
import { LoadingIcon } from './Icons';

interface StatusDisplayProps {
  status: ProcessingStatus;
}

const statusMessages: Record<ProcessingStatus, string> = {
  [ProcessingStatus.IDLE]: 'Waiting for file...',
  [ProcessingStatus.UPLOADING]: 'Reading your document...',
  [ProcessingStatus.GENERATING_SCRIPT]: 'Crafting the podcast script...',
  [ProcessingStatus.GENERATING_AUDIO]: 'Generating voiceover...',
  [ProcessingStatus.COMPLETE]: 'Your podcast is ready!',
  [ProcessingStatus.ERROR]: 'An error occurred.',
};

const StatusDisplay: React.FC<StatusDisplayProps> = ({ status }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-10 text-center">
      <LoadingIcon className="w-16 h-16 animate-spin text-sky-400" />
      <p className="text-xl font-medium text-gray-300">{statusMessages[status]}</p>
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        <div 
            className="bg-sky-500 h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ width: status === ProcessingStatus.UPLOADING ? '25%' : status === ProcessingStatus.GENERATING_SCRIPT ? '50%' : '75%' }}
        ></div>
      </div>
    </div>
  );
};

export default StatusDisplay;
