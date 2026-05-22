import io
from pypdf import PdfReader

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """
    Extracts plain text from uploaded PDF pitch deck bytes using the native pypdf library.
    
    Args:
        pdf_bytes (bytes): The raw binary content of the PDF file.
        
    Returns:
        str: Clean extracted text ready to be processed by the LLM.
        
    Raises:
        ValueError: If the file is corrupted or cannot be parsed as a PDF.
    """
    try:
        # Load the bytes into an in-memory stream
        pdf_stream = io.BytesIO(pdf_bytes)
        reader = PdfReader(pdf_stream)
        
        extracted_pages = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                extracted_pages.append(f"--- Page {i + 1} ---\n{text}")
                
        full_text = "\n\n".join(extracted_pages).strip()
        
        if not full_text:
            raise ValueError("No extractable text was found in the PDF. It might be an image-only scan.")
            
        return full_text
    except Exception as e:
        raise ValueError(f"Failed to parse PDF document: {str(e)}")
