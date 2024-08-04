from fastapi import HTTPException
import boto3, pdfplumber, os
from io import BytesIO
from docx import Document

def extract_text_from_pdf(pdf_file):
    """Extracts text from a PDF file stream."""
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
    return text

def extract_text_from_doc(doc_file):
    """Extracts text from a DOC or DOCX file stream."""
    text = ""
    try:
        document = Document(doc_file)
        for paragraph in document.paragraphs:
            text += paragraph.text + "\n"
    except Exception as e:
        print(f"Failed to read DOC file: {e}")
        return None
    return text

def getFilesInS3AsText(s3BucketName, filePath, fileName):
    aws_region = 'us-west-1'

    # Initialize S3 client
    s3 = boto3.client(
        's3',
        region_name=aws_region,
        # aws_access_key_id=aws_access_key_id,
        # aws_secret_access_key=aws_secret_access_key,
        # aws_session_token=aws_session_token
    )

    fileNameAbs = filePath + "/" + fileName
    # Fetch list of PDF files from S3 based on the directory prefix
    try:
        response = s3.list_objects_v2(Bucket= s3BucketName, Prefix=fileNameAbs)
        #print(response)
        if 'Contents' not in response:
            raise HTTPException(status_code=404, detail="No files found in specified directory")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list files in S3: {str(e)}")

    # Map file extensions to their corresponding text extraction functions
    extract_text_functions = {
        '.pdf': extract_text_from_pdf,
        '.doc': extract_text_from_doc,
        '.docx': extract_text_from_doc
    }

    filesAsText = []

    for item in response['Contents']:
        file_extension = os.path.splitext(item['Key'])[1].lower()
        if file_extension in extract_text_functions:
            obj = s3.get_object(Bucket=s3BucketName, Key=item['Key'])
            with BytesIO(obj['Body'].read()) as file_stream:
                fileAsText = extract_text_functions[file_extension](file_stream)
                if fileAsText:
                    filesAsText.append(fileAsText)
                else:
                    raise HTTPException(status_code=500, detail=f"Failed to extract text.")
        else:
            raise HTTPException(status_code=500, detail=f"Unsupported file type.")
    
    return filesAsText
