import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300">
        Paper to Podcast AI
      </h1>
      <p className="mt-3 text-lg text-gray-400 max-w-2xl mx-auto">
        Transform complex research papers into engaging podcasts. Just upload a PDF file and let AI do the rest.
      </p>
    </header>
  );
};