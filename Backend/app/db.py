from pymongo import AsyncMongoClient

from . import config

client = AsyncMongoClient(config.MONGO_URI, serverSelectionTimeoutMS=3000)
db = client[config.MONGO_DB]
