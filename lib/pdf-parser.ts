import * as pdfjsLib from 'pdfjs-dist';

/**
 * Sabse bada fix: Worker ko local module se load karna.
 * Isse CDN (cdnjs/unpkg) ka jhanjhat hi khatam ho jayega.
 */
if (typeof window !== 'undefined') {
  // Hum legacy worker use karenge jo Next.js ke sath zyada stable hai
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
}

/**
 * PDF Extract Function
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    // 1. File ko ArrayBuffer mein convert karein
    const arrayBuffer = await file.arrayBuffer();
    
    // 2. PDF load karein
    const loadingTask = pdfjsLib.getDocument({ 
      data: arrayBuffer,
      useWorkerFetch: true, // Worker fetch enable karein
      isEvalSupported: false 
    });
    
    const pdf = await loadingTask.promise;
    let fullText = '';

    // 3. Har page ka text nikalen
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ');
        
      fullText += pageText + '\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('PDF Extraction Error:', error);
    throw new Error('PDF read nahi ho payi. Kripya file check karein.');
  }
}