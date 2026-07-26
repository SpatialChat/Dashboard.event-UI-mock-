#!/usr/bin/env python3
from pathlib import Path
import math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "video-assets"
RENDER = ROOT / "video-render"
SCENES = RENDER / "scenes"
SEGS = RENDER / "segments"
OUT = ROOT / "SpatialChat-product-film-1280x720.mp4"
FFMPEG = Path("/private/tmp/spatialchat-video-py/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v7.1")
W, H, FPS = 1280, 720, 30
FONT = "/System/Library/Fonts/SFNS.ttf"
FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

SCENE_DATA = [
    (5.5, None, "One platform. Every event moment.", "SPATIALCHAT", "dark"),
    (6.0, None, "Create. Invite. Host. Understand.", "EVENTS THAT FEEL HUMAN", "light"),
    (7.5, "home.png", "Know what’s working.", "A clean, real-time view of your event business.", "ui"),
    (7.5, "events.png", "Build a branded event in minutes.", "Plan every format without slowing your team down.", "ui"),
    (7.0, "registration.png", "One registration flow. Every audience.", "Capture the people and signals that matter.", "ui"),
    (9.0, "stage.png", "Go live in a space built for presence.", "Stage, rooms and conversation—together.", "ui-dark"),
    (7.5, "engagement.png", "Turn viewers into participants.", "See who leaned in, what landed and where to follow up.", "ui"),
    (7.0, "ai.png", "SpatialChat AI keeps every moment useful.", "From live questions to post-event intelligence.", "ui"),
    (8.0, "recordings.png", "Every session becomes reusable content.", "Recordings and clips, ready for the next campaign.", "ui-dark"),
    (7.5, "integrations.png", "Your event data, already connected.", "Bring your CRM and workflows into the same story.", "ui"),
    (8.5, "analytics.png", "See the full story—not just attendance.", "Engagement, behavior and outcomes in one premium view.", "ui"),
    (7.5, "revenue.png", "Prove impact. Grow revenue.", "Tie every experience to measurable business value.", "ui"),
    (6.28, None, "Events people remember.\nData teams can use.", "SPATIALCHAT", "close"),
]

def font(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)

def gradient(c1, c2):
    a = np.zeros((H, W, 3), dtype=np.uint8)
    x = np.linspace(0, 1, W)[None, :, None]
    y = np.linspace(0, 1, H)[:, None, None]
    mix = np.clip(.62*x + .38*y, 0, 1)
    a[:] = (np.array(c1)*(1-mix)+np.array(c2)*mix).astype(np.uint8)
    return Image.fromarray(a, "RGB")

def fit_cover(img, size):
    tw, th = size
    scale = max(tw/img.width, th/img.height)
    img = img.resize((round(img.width*scale), round(img.height*scale)), Image.Resampling.LANCZOS)
    l = (img.width-tw)//2; t = (img.height-th)//2
    return img.crop((l,t,l+tw,t+th))

def round_mask(size, radius):
    m = Image.new("L", size, 0); d = ImageDraw.Draw(m)
    d.rounded_rectangle((0,0,size[0]-1,size[1]-1), radius, fill=255)
    return m

def logo_lockup(canvas, x, y, dark=False, scale=1.0):
    mark_path = ROOT / "assets/brands" / ("spatialchat-mark.png" if dark else "spatialchat-mark-white.png")
    mark = Image.open(mark_path).convert("RGBA")
    mark.thumbnail((round(42*scale), round(42*scale)), Image.Resampling.LANCZOS)
    canvas.alpha_composite(mark, (x, y))
    d = ImageDraw.Draw(canvas)
    d.text((x+round(52*scale), y+round(4*scale)), "SpatialChat", font=font(round(27*scale), True), fill=(22,27,45,255) if dark else (255,255,255,255))

def wrap(draw, text, fnt, maxw):
    out=[]
    for para in text.split("\n"):
        words=para.split(); line=""
        for w in words:
            test=(line+" "+w).strip()
            if draw.textbbox((0,0),test,font=fnt)[2] <= maxw: line=test
            else: out.append(line); line=w
        if line: out.append(line)
    return "\n".join(out)

def render_scene(idx, image_name, headline, sub, mode):
    if mode in ("dark", "close"):
        base = gradient((5,10,32), (67,38,255)).convert("RGBA")
        glow = Image.new("RGBA", (W,H), (0,0,0,0)); gd=ImageDraw.Draw(glow)
        gd.ellipse((760,-240,1420,420), fill=(62,220,255,70)); gd.ellipse((-250,390,450,1050), fill=(135,71,255,70))
        base = Image.alpha_composite(base, glow.filter(ImageFilter.GaussianBlur(75)))
        d=ImageDraw.Draw(base)
        logo_lockup(base, 76, 58, False, 1.0)
        hf=font(68 if mode=="dark" else 62, True)
        copy=wrap(d,headline,hf,1050)
        box=d.multiline_textbbox((0,0),copy,font=hf,spacing=8)
        y=(H-(box[3]-box[1]))//2
        d.multiline_text((76,y),copy,font=hf,fill="white",spacing=8)
        d.text((78,y+(box[3]-box[1])+34),sub,font=font(18,True),fill=(190,203,255,255),spacing=3)
        d.rounded_rectangle((76,H-84,278,H-48),18,fill=(255,255,255,30),outline=(255,255,255,60))
        d.text((96,H-76),"MAKE SPACE FOR MORE",font=font(13,True),fill="white")
        return base.convert("RGB")
    if mode == "light":
        base=Image.new("RGBA",(W,H),(247,248,252,255)); d=ImageDraw.Draw(base)
        logo_lockup(base,76,58,True,.92)
        d.text((76,234),"THE EVENT PLATFORM FOR",font=font(17,True),fill=(92,82,232,255))
        copy=wrap(d,headline,font(65,True),1080)
        d.multiline_text((76,275),copy,font=font(65,True),fill=(18,24,43,255),spacing=8)
        d.rounded_rectangle((76,470,575,552),24,fill=(255,255,255,255),outline=(220,223,232,255),width=2)
        for i,t in enumerate(["CREATE","INVITE","HOST","UNDERSTAND"]):
            x=98+i*116; d.text((x,501),t,font=font(12,True),fill=(50,55,75,255))
            if i<3: d.text((x+91,497),"→",font=font(18),fill=(104,91,255,255))
        return base.convert("RGB")
    bg = gradient((243,246,252),(235,239,250)).convert("RGBA")
    d=ImageDraw.Draw(bg)
    logo_lockup(bg,58,35,True,.75)
    shot=Image.open(ASSETS/image_name).convert("RGB")
    shot=fit_cover(shot,(820,510))
    # dark UI shots retain drama; light shots get a subtle neutral treatment.
    card=Image.new("RGBA",(850,540),(255,255,255,255))
    card.alpha_composite(shot.convert("RGBA"),(15,15))
    mask=round_mask(card.size,24)
    shadow=Image.new("RGBA",card.size,(10,20,55,85)).filter(ImageFilter.GaussianBlur(22))
    bg.alpha_composite(shadow,(389,121))
    bg.paste(card,(374,106),mask)
    d=ImageDraw.Draw(bg)
    d.rounded_rectangle((55,144,330,174),15,fill=(102,86,245,255))
    d.text((72,151),"SPATIALCHAT PLATFORM",font=font(12,True),fill="white")
    copy=wrap(d,headline,font(44,True),300)
    d.multiline_text((55,204),copy,font=font(44,True),fill=(14,20,38,255),spacing=5)
    hb=d.multiline_textbbox((0,0),copy,font=font(44,True),spacing=5)
    sy=224+(hb[3]-hb[1])
    scopy=wrap(d,sub,font(19),286)
    d.multiline_text((57,sy),scopy,font=font(19),fill=(91,101,125,255),spacing=7)
    d.line((56,617,324,617),fill=(190,196,213,255),width=1)
    d.text((56,635),f"0{idx+1}",font=font(14,True),fill=(105,91,255,255))
    d.text((92,635),"PRODUCT STORY",font=font(12,True),fill=(110,118,139,255))
    return bg.convert("RGB")

def make_audio(seconds):
    sr=48000; t=np.arange(int(sr*seconds))/sr
    # Original ambient bed: soft major-sixth pad, pulse and restrained shimmer.
    freqs=[110.0,138.59,164.81,220.0]
    y=np.zeros_like(t)
    for i,f in enumerate(freqs):
        y += .035*np.sin(2*np.pi*f*t + i*.7) + .012*np.sin(2*np.pi*f*2*t+i)
    pulse=(.55+.45*np.sin(2*np.pi*.5*t))
    y*=pulse
    shimmer=.006*np.sin(2*np.pi*(440+10*np.sin(2*np.pi*.04*t))*t)
    y+=shimmer
    fade=np.minimum(np.clip(t/2,0,1),np.clip((seconds-t)/3,0,1)); y*=fade
    pcm=np.int16(np.clip(y,-1,1)*32767)
    path=RENDER/"spatialchat-original-score.wav"
    with wave.open(str(path),"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    return path

def run(cmd):
    print(" ".join(map(str,cmd)))
    subprocess.run(list(map(str,cmd)),check=True)

def main():
    SCENES.mkdir(parents=True,exist_ok=True); SEGS.mkdir(parents=True,exist_ok=True)
    concat=[]
    total=sum(s[0] for s in SCENE_DATA)
    for i,(dur,img,head,sub,mode) in enumerate(SCENE_DATA):
        scene=SCENES/f"scene-{i:02}.png"; render_scene(i,img,head,sub,mode).save(scene,quality=95)
        seg=SEGS/f"segment-{i:02}.mp4"
        frames=round(dur*FPS)
        vf=f"zoompan=z='min(zoom+0.00012,1.018)':d={frames}:s={W}x{H}:fps={FPS},format=yuv420p"
        run([FFMPEG,"-y","-loop","1","-i",scene,"-vf",vf,"-frames:v",frames,"-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p",seg])
        concat.append(f"file '{seg}'\n")
    manifest=RENDER/"concat.txt"; manifest.write_text("".join(concat))
    silent=RENDER/"silent.mp4"
    run([FFMPEG,"-y","-f","concat","-safe","0","-i",manifest,"-c","copy",silent])
    audio=make_audio(total)
    run([FFMPEG,"-y","-i",silent,"-i",audio,"-c:v","copy","-c:a","aac","-b:a","192k","-t",f"{total:.2f}","-movflags","+faststart",OUT])
    print(f"Created {OUT} ({total:.2f}s)")

if __name__ == "__main__": main()
