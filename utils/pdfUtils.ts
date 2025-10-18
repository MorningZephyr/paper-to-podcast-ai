import * as pdfjsLib from 'pdfjs-dist';

// The worker must be loaded from a URL. We use a CDN for this.
// Using unpkg with the non-minified worker for better compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.mjs`;

/**
 * Extracts all text content from a given PDF file.
 * @param file The PDF file object to process.
 * @returns A promise that resolves to a single string containing all the text from the PDF.
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  console.log('🔍 [PDF Parser] Starting PDF extraction...');
  console.log('📄 [PDF Parser] File details:', {
    name: file.name,
    size: file.size,
    type: file.type
  });
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    console.log('✅ [PDF Parser] ArrayBuffer loaded, size:', arrayBuffer.byteLength);
    
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    console.log('⏳ [PDF Parser] Loading PDF document...');
    
    const pdf = await loadingTask.promise;
    console.log('✅ [PDF Parser] PDF loaded successfully!');
    console.log('📊 [PDF Parser] Total pages:', pdf.numPages);
    
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      console.log(`📖 [PDF Parser] Processing page ${i}/${pdf.numPages}...`);
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      // The `item.str` contains the text. We join all items on a page with a space.
      const pageText = textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
      console.log(`✅ [PDF Parser] Page ${i} extracted, ${pageText.length} characters`);
      fullText += pageText + '\n\n'; // Add newlines between pages for structure
    }
    
    console.log('✅ [PDF Parser] Extraction complete!');
    console.log('📝 [PDF Parser] Total text length:', fullText.length);
    console.log('📝 [PDF Parser] First 200 chars:', fullText.substring(0, 200));
    
    return fullText.trim();
  } catch (error) {
    console.error('❌ [PDF Parser] Error during extraction:', error);
    throw error;
  }
}