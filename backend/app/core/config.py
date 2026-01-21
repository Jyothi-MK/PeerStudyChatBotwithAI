import os
from dotenv import load_dotenv

load_dotenv()  # load variables from .env

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
