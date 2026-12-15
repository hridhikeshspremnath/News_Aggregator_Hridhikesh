from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..db import db
from ..deps import current_user
from ..services import local_chat

router = APIRouter(prefix="/api", tags=["local"])


class Locality(BaseModel):
    city: str = Field(min_length=2, max_length=60)


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=300)


async def _city(user: str) -> str:
    u = await db.users.find_one({"_id": user})
    if not u or not u.get("locality"):
        raise HTTPException(400, "Set your locality first: PUT /api/user/locality")
    return u["locality"]


@router.put("/user/locality")
async def set_locality(body: Locality, user: str = Depends(current_user)):
    await db.users.update_one({"_id": user}, {"$set": {"locality": body.city.strip()}})
    return {"city": body.city.strip()}


@router.get("/user/locality")
async def get_locality(user: str = Depends(current_user)):
    u = await db.users.find_one({"_id": user})
    return {"city": u.get("locality") if u else None}


@router.get("/local/briefing")
async def briefing(user: str = Depends(current_user)):
    city = await _city(user)
    return {"city": city, "items": await local_chat.briefing(city)}


@router.post("/local/chat")
async def chat(body: ChatIn, user: str = Depends(current_user)):
    city = await _city(user)
    return {"reply": await local_chat.reply(city, body.message)}
