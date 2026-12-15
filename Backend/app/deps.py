from fastapi import Header

from .db import db


async def current_user(x_user_id: str = Header(default="demo-user")) -> str:
    await db.users.update_one({"_id": x_user_id}, {"$setOnInsert": {"locality": None}}, upsert=True)
    return x_user_id
