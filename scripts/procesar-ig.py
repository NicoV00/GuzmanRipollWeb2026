# Recorta los casos de Instagram (originales-resultados/instagram) en pares antes/después limpios:
# sin rótulos "Antes/Después", barras, anotaciones ni la dirección al pie.
from PIL import Image
import sys
SRC = "originales-resultados/instagram/"
OUT = "public/images/resultados/ig/"
# (archivo, caja antes, caja después) — cajas en px del original (x0, y0, x1, y1)
PARES = {
  "mastopexia-l-315": [("DgfoXQPkYhZ_1", (0,0,532,1080), (548,0,1080,1080)),
                        ("DgfoXQPkYhZ_2", (0,0,532,1080), (548,0,1080,1080))],
  "aumento-315-un-ano": [("DgNY_LtEV3R_1", (0,0,528,951), (552,0,1080,951)),
                          ("DgNY_LtEV3R_3", (0,0,528,952), (552,0,1080,952))],
  "aumento-320-deportista": [("DfuZNceEYdX_1", (0,0,520,870), (560,0,1080,870)),
                              ("DfuZNceEYdX_3", (0,0,520,870), (560,0,1080,870))],
  "mastopexia-implantes": [("Dfhy_2ikTkF_2", None, None)],
  "explantacion-recambio": [("DYiV2EajO7y_1", (0,0,520,655), (0,700,520,1270)),
                             ("DYiV2EajO7y_1", (562,0,1080,655), (562,700,1080,1270))],
  "reduccion-mamaria": [(("DbEhOR2jNMz_2","DbEhOR2jNMz_3"), (0,0,1080,1270), (0,0,1080,1270)),
                         (("DbEhOR2jNMz_6","DbEhOR2jNMz_7"), (0,0,1080,1270), (0,0,1080,1270))],
  "aumento-255-un-ano": [(("DZlLsnjEZ8m_4","DZlLsnjEZ8m_3"), (0,0,1080,1280), (0,0,1080,1280)),
                          (("DZlLsnjEZ8m_6","DZlLsnjEZ8m_5"), (0,0,1080,1280), (0,0,1080,1280))],
}
BOXES_DFHY = ((650,332,1080,1076), (0,332,490,1076))  # antes = foto derecha, después = izquierda
def load(n): return Image.open(SRC + n + ".jpg").convert("RGB")
for slug, pares in PARES.items():
  for k, (f, a, d) in enumerate(pares, 1):
    if isinstance(f, tuple): ia, idp = load(f[0]).crop(a), load(f[1]).crop(d)
    else:
      im = load(f)
      if a is None:  # collage azul: detecta los dos bloques de foto (columnas no azules)
        a, d = BOXES_DFHY
        ia, idp = im.crop(a), im.crop(d)
      else: ia, idp = im.crop(a), im.crop(d)
    ia.save(f"{OUT}{slug}-{k}-antes.webp", quality=82)
    idp.save(f"{OUT}{slug}-{k}-despues.webp", quality=82)
    print(slug, k, ia.size, idp.size)

# Restos del logo partido al separar la grilla de explantación: se borran con inpainting.
import cv2, numpy as np
def borrar(path, x0, y0, x1, y1):
  im = cv2.imread(path); m = np.zeros(im.shape[:2], np.uint8)
  roi = im[y0:y1, x0:x1].astype(int); B, G, R = roi[..., 0], roi[..., 1], roi[..., 2]
  # tinta del logo: azul o gris oscuro; la piel (R >> B) queda afuera
  L = (R + G + B) / 3; fondo = np.percentile(L, 90)
  tinta = ((B - R) > 8) | ((L < fondo - 25) & ((R - B) < 22)) | (L < 75)  # letras oscuras sobre el hombro
  m[y0:y1, x0:x1] = tinta.astype(np.uint8) * 255
  m = cv2.dilate(m, np.ones((5, 5), np.uint8))
  cv2.imwrite(path, cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA), [cv2.IMWRITE_WEBP_QUALITY, 82])
borrar(OUT + "explantacion-recambio-1-antes.webp", 430, 10, 520, 140)
borrar(OUT + "explantacion-recambio-2-antes.webp", 0, 10, 90, 140)
