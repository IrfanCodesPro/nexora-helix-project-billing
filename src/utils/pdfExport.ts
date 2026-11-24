import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export interface PDFExportOptions {
  elementId: string;
  filename: string;
  theme?: 'dark' | 'light';
  onStart?: () => void;
  onSuccess?: () => void;
  onError?: (err: unknown) => void;
}

export async function generatePDFDocument(
  elementId: string,
  theme: 'dark' | 'light' = 'dark'
): Promise<{ pdf: jsPDF; canvas: HTMLCanvasElement; dataUri: string; blob: Blob }> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Target preview element #${elementId} not found`);
  }

  // Capture using html2canvas-pro with high scale for retina-sharp text (supports oklch/oklab)
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: theme === 'dark' ? '#030713' : '#ffffff',
    scrollX: 0,
    scrollY: 0,
  });

  const imgData = canvas.toDataURL('image/png');

  // A4 dimensions in mm: 210 x 297
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pageHeight = 297;
  const imgWidth = pdfWidth;
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  // First page
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
  heightLeft -= pageHeight;

  // Add subsequent pages if content exceeds standard A4 height
  while (heightLeft > 5) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;
  }

  const dataUri = pdf.output('datauristring');
  const blob = pdf.output('blob');

  return { pdf, canvas, dataUri, blob };
}

export async function exportToPDF({
  elementId,
  filename,
  theme = 'dark',
  onStart,
  onSuccess,
  onError,
}: PDFExportOptions): Promise<Blob | null> {
  try {
    if (onStart) onStart();

    const { pdf, blob } = await generatePDFDocument(elementId, theme);

    const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    pdf.save(safeFilename);

    if (onSuccess) onSuccess();

    // Return blob for email attachment if needed
    return blob;
  } catch (err) {
    console.error('PDF Generation failed:', err);
    if (onError) onError(err);
    return null;
  }
}

