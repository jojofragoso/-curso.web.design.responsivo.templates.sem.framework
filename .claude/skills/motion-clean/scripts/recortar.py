"""Recorta a pessoa de cada quadro (fundo transparente) com o segmentador de selfie do MediaPipe.
uso: python3 recortar.py pasta_frames pasta_saida modelo.tflite
Gera PNGs RGBA com o mesmo número. Suaviza a máscara no tempo para não tremer."""
import sys,os,glob,numpy as np,mediapipe as mp
from PIL import Image,ImageFilter
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
src,out,model=sys.argv[1],sys.argv[2],sys.argv[3];os.makedirs(out,exist_ok=True)
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=model),output_confidence_masks=True,output_category_mask=False))
prev=None
for f in sorted(glob.glob(src+'/*.jpg')):
    im=np.asarray(Image.open(f).convert('RGB'))
    r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=im))
    a=1-np.squeeze(r.confidence_masks[0].numpy_view())
    if prev is not None:a=.6*a+.4*prev
    prev=a
    m=Image.fromarray((np.clip((a-.35)/.3,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    Image.fromarray(np.dstack([im,np.asarray(m)])).save(os.path.join(out,os.path.basename(f)[:-4]+'.png'),optimize=False,compress_level=1)
print('ok',len(os.listdir(out)))
