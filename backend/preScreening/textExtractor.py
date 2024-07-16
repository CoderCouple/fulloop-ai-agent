import pdfplumber
from docx import Document

def extract_text_from_pdf(pdf_file):
    text = ""
    try:
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                extracted_text = page.extract_text()
                if extracted_text:
                    text += extracted_text + "\n"
    except Exception as e:
        print(f"Failed to read PDF file: {e}")
        return None
    # print(text)
    return text

def extract_text_from_doc(doc_file):
    text = ""
    try:
        document = Document(doc_file)
        for paragraph in document.paragraphs:
            text += paragraph.text + "\n"
    except Exception as e:
        print(f"Failed to read DOC file: {e}")
        return None
    return text
