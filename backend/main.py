import os
import io
from fastapi import FastAPI, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image, ImageEnhance, ImageFilter

app = FastAPI(title="PixelMind AI Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(__file__)
STATIC_DIR = os.path.join(BASE_DIR, "static")
EXPORTS_DIR = os.path.join(STATIC_DIR, "exports")
os.makedirs(EXPORTS_DIR, exist_ok=True)


@app.get("/")
def root():
    return {"message": "PixelMind AI Engine running"}


@app.post("/ai/enhance-image")
async def enhance_image(file: UploadFile = File(...)):
    """
    Simple AI-like enhancement:
    - Unsharp mask (sharpen)
    - Slight contrast boost
    """
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert("RGB")

    img = img.filter(ImageFilter.UnsharpMask(radius=1, percent=150, threshold=3))
    img = ImageEnhance.Contrast(img).enhance(1.1)
    img = ImageEnhance.Sharpness(img).enhance(1.2)

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    out_path = os.path.join(EXPORTS_DIR, f"enhanced_{file.filename}")
    with open(out_path, "wb") as f:
        f.write(buf.getvalue())

    return FileResponse(out_path, media_type="image/png", filename=os.path.basename(out_path))


@app.post("/ai/crop")
async def crop_image(
    x: int = Query(...),
    y: int = Query(...),
    w: int = Query(...),
    h: int = Query(...),
    file: UploadFile = File(...),
):
    """
    Crops the uploaded image according to x,y,w,h.
    Frontend currently calls it with a centered crop.
    """
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert("RGB")

    cropped = img.crop((x, y, x + w, y + h))

    buf = io.BytesIO()
    cropped.save(buf, format="PNG")
    buf.seek(0)

    out_path = os.path.join(EXPORTS_DIR, f"crop_{file.filename}")
    with open(out_path, "wb") as f:
        f.write(buf.getvalue())

    return FileResponse(out_path, media_type="image/png", filename=os.path.basename(out_path))
