#!/bin/bash
# Joins the Blender frames, the titles and the sound into the finished video.  edit.sh FRAMES TITLES sound.wav out.mp4
ffmpeg -v error -stats -y -framerate 30 -start_number 1 -i "$1/%04d.png" -framerate 30 -start_number 1 -i "$2/%04d.png" -i "$3" \
 -filter_complex "[0]eq=gamma=1.1:saturation=1.04,vignette=PI/8,noise=alls=3:allf=t[v];[v][1]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o];[2]loudnorm=I=-15.5:TP=-1.5:LRA=9,aresample=48000[a]" \
 -map "[o]" -map "[a]" -c:v libx264 -preset slow -crf 19 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$4"
