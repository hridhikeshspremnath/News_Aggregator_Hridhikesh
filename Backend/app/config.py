import os
from dotenv import load_dotenv

load_dotenv()

NEWS_PROVIDER = os.getenv("NEWS_PROVIDER", "gnews").lower()
NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "news_aggregator")
CACHE_TTL = 300  # seconds
CATEGORIES = ["tech", "finance", "global", "sports"]
