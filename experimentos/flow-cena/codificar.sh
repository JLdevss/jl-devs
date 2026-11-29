#!/usr/bin/env bash
# Converte os vídeos do Google Flow (8 s, ampliados para 1080p) nos arquivos do hero por rolagem.
#   bash codificar.sh <ramo> <paisagem.mp4> <retrato.mp4>
#   ex.: bash codificar.sh estetica ~/Downloads/estetica-16x9.mp4 ~/Downloads/estetica-9x16.mp4
# Saída em public/<ramo>/assets/cena/:
#   cena.mp4 (1920x1080), cena-retrato.mp4 (1080x1920), cena-retrato-leve.mp4 (720x1280),
#   cada um com .hevc.mp4 e .av1.mp4; cena-poster(-retrato) = 1º quadro, cena-final(-retrato) = último,
#   cada um em .jpg, .avif e .webp.
# Keyframe a cada 8 quadros (busca leve no scrub), sem B-frames, sem áudio, faststart.
# Denoise leve (hqdn3d) tira o grão da ampliação do Flow; CRFs calibrados por VMAF
# (pousada paisagem H.264: CRF 26 + denoise = VMAF 93, 5,6 MB; CRF 23 = 8 MB; CRF 28 = VMAF 89).
set -euo pipefail
cd "$(dirname "$0")"
FF="${FFMPEG:-/c/Users/lucas/AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffmpeg.exe}"
RAMO="$1"; PAIS="$2"; RET="$3"
OUT="../../public/$RAMO/assets/cena"
mkdir -p "$OUT"
esc() { echo "hqdn3d=1.5:1.2:4:3,scale=$1:$2:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=$1:$2"; }
quadro() { echo "scale=$1:$2:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=$1:$2"; }

h264() {  # $1 entrada, $2 filtro, $3 saída, $4 CRF, $5 nível
  "$FF" -y -loglevel error -i "$1" -vf "$2" -an -c:v libx264 -preset veryslow -tune film -profile:v high -level:v "$5" \
    -pix_fmt yuv420p -g 8 -keyint_min 8 -sc_threshold 0 -bf 0 -x264-params aq-mode=3:aq-strength=0.9 \
    -crf "$4" -movflags +faststart "$3"
}
modernos() {  # $1 entrada, $2 filtro, $3 saída .mp4 (gera .hevc.mp4 e .av1.mp4), $4 CRF HEVC, $5 CRF AV1
  local base="${3%.mp4}"
  "$FF" -y -loglevel error -i "$1" -vf "$2" -an -c:v libx265 -preset slow -crf "$4" -pix_fmt yuv420p -tag:v hvc1 \
    -x265-params keyint=8:min-keyint=8:scenecut=0:bframes=0:aq-mode=3:log-level=error -movflags +faststart "$base.hevc.mp4"
  "$FF" -y -loglevel error -i "$1" -vf "$2" -an -c:v libsvtav1 -preset 4 -crf "$5" -g 8 -pix_fmt yuv420p10le \
    -svtav1-params tune=0:scd=0:enable-overlays=0:svt-log-level=1 -movflags +faststart "$base.av1.mp4"
}
quadros() {  # $1 entrada, $2 filtro, $3 base (sem extensão), $4 primeiro|ultimo
  if [[ "$4" == "ultimo" ]]; then
    # lê só o último ~0,3 s e grava por cima a cada quadro: fica o último
    "$FF" -y -loglevel error -sseof -0.3 -i "$1" -vf "$2" -update 1 -q:v 2 "$3.jpg"
  else
    "$FF" -y -loglevel error -i "$1" -vf "$2" -frames:v 1 -q:v 2 "$3.jpg"
  fi
  "$FF" -y -loglevel error -i "$3.jpg" -c:v libaom-av1 -still-picture 1 -crf 26 -cpu-used 2 -pix_fmt yuv420p10le "$3.avif"
  "$FF" -y -loglevel error -i "$3.jpg" -c:v libwebp -quality 90 -compression_level 6 "$3.webp"
}

# paisagem (desktop e tablet)
h264 "$PAIS" "$(esc 1920 1080)" "$OUT/cena.mp4" 26 4.2
modernos "$PAIS" "$(esc 1920 1080)" "$OUT/cena.mp4" 27 33
quadros "$PAIS" "$(quadro 1920 1080)" "$OUT/cena-poster" primeiro
quadros "$PAIS" "$(quadro 1920 1080)" "$OUT/cena-final" ultimo

# retrato (celular): HD 1080x1920 e leve 720x1280
h264 "$RET" "$(esc 1080 1920)" "$OUT/cena-retrato.mp4" 26 4.2
h264 "$RET" "$(esc 720 1280)" "$OUT/cena-retrato-leve.mp4" 27 4.0
modernos "$RET" "$(esc 1080 1920)" "$OUT/cena-retrato.mp4" 27 33
modernos "$RET" "$(esc 720 1280)" "$OUT/cena-retrato-leve.mp4" 28 35
quadros "$RET" "$(quadro 1080 1920)" "$OUT/cena-poster-retrato" primeiro
quadros "$RET" "$(quadro 1080 1920)" "$OUT/cena-final-retrato" ultimo

ls -la "$OUT"
