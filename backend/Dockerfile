# Use the official Python image from the Docker Hub
FROM public.ecr.aws/docker/library/python:3

# Set the working directory
WORKDIR /app

# Copy the requirements.txt file into the container
COPY requirements.txt .

# Install the dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the FastAPI application code into the container
COPY . .

# Expose the port the app runs on
EXPOSE 8000

# Command to run the application
CMD ["uvicorn", "main:main_app", "--host", "0.0.0.0", "--port", "8000"]

# docker build -t python-fastapi-app .
# docker run -d --name python-fastapi-app -p 8000:8000 python-fastapi-app
