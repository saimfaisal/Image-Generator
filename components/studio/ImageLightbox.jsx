"use client";

import { X, ZoomIn, ZoomOut } from "lucide-react";

export function ImageLightbox({ image, zoom, onZoomIn, onZoomOut, onClose }) {
  if (!image) return null;

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label="Image preview" onClick={onClose}>
    <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-xl bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Close image preview"><X size={22} /></button>
    <div className="flex max-h-full max-w-6xl flex-col items-center gap-4" onClick={(event) => event.stopPropagation()}>
      <div className="flex h-[78vh] max-h-[78vh] w-[92vw] max-w-6xl items-center justify-center overflow-hidden overscroll-none rounded-xl bg-black/30 p-2" onWheel={(event) => { event.preventDefault(); if (event.deltaY < 0) onZoomIn(); else onZoomOut(); }}>
        <img src={image.url} alt={image.prompt || "Image preview"} className="max-h-full max-w-full object-contain transition-transform duration-200" style={{ transform: `scale(${zoom / 100})` }} />
      </div>
      <div className="!text-white flex items-center gap-3 rounded-xl border-2 border-white/70 bg-[#050505] px-4 py-2.5 text-base shadow-2xl" style={{ color: "#ffffff", opacity: 1 }}>
        <button type="button" onClick={onZoomOut} disabled={zoom <= 50} className="!text-white rounded-lg p-2 hover:bg-white/10 disabled:opacity-60" style={{ color: "#ffffff" }} aria-label="Zoom out"><ZoomOut size={20} /></button>
        <span className="!text-white min-w-14 text-center text-lg font-bold" style={{ color: "#ffffff", textShadow: "0 0 5px #ffffff" }}>{zoom}%</span>
        <button type="button" onClick={onZoomIn} disabled={zoom >= 200} className="!text-white rounded-lg p-2 hover:bg-white/10 disabled:opacity-60" style={{ color: "#ffffff" }} aria-label="Zoom in"><ZoomIn size={20} /></button>
      </div>
      {image.prompt && <p className="max-w-2xl text-center text-xs leading-5 text-white" style={{ color: "#ffffff" }}>{image.prompt}</p>}
    </div>
  </div>;
}
