import { useEffect, useRef } from "react";

const VIDEO_URL = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_070502_bacae70d-69f5-465a-a251-724e51cef5d2.mp4";
const STILL_URL = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_070316_b451f241-844e-4014-9990-8d306472fdfd.png&w=900&q=90";
const FRAME_COUNT = 65;
const CAPTURE_WIDTH = 330;
const CAPTURE_HEIGHT = 440;

const vertexSource = `
attribute vec2 aPosition;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const fragmentSource = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
void main() {
  vec4 pixel = texture2D(uTexture, vUv);
  float strongest = max(pixel.r, pixel.b);
  float greenDifference = pixel.g - strongest;
  float alpha = 1.0 - smoothstep(0.10, 0.38, greenDifference);
  float spill = smoothstep(0.05, 0.16, greenDifference);
  pixel.g = mix(pixel.g, min(pixel.g, strongest * 0.96), spill);
  gl_FragColor = vec4(pixel.rgb * alpha, alpha);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed");
  }
  return shader;
}

function makeTexture(gl, source) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return texture;
}

export default function HandCursor() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapRef.current;
    if (!canvas || !wrapper) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      wrapper.classList.add("hand-cursor-fallback");
      return undefined;
    }

    let program;
    try {
      const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
      program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    } catch (error) {
      console.warn("DocMate hand shader could not start:", error);
      wrapper.classList.add("hand-cursor-fallback");
      return undefined;
    }

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const vertices = new Float32Array([
      -1, -1, 0, 0,  1, -1, 1, 0,
      -1,  1, 0, 1,  1,  1, 1, 1,
    ]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const stride = 4 * Float32Array.BYTES_PER_ELEMENT;
    const position = gl.getAttribLocation(program, "aPosition");
    const uv = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(uv);
    gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);
    const sampler = gl.getUniformLocation(program, "uTexture");
    gl.uniform1i(sampler, 0);

    let stillTexture = null;
    let frames = [];
    let currentFrame = 0;
    let targetFrame = 0;
    let raf = 0;
    let captureRaf = 0;
    let lastCaptureTime = -1;
    let lastPointerTime = 0;
    let hasPointer = false;
    let pointerInside = false;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothX = 0.5;
    let smoothY = 0.5;
    let previousTime = performance.now();
    let destroyed = false;
    let videoStarted = false;

    const still = new Image();
    still.crossOrigin = "anonymous";
    still.onload = () => {
      if (destroyed) return;
      try {
        stillTexture = makeTexture(gl, still);
      } catch (error) {
        console.warn("DocMate hand still could not be loaded:", error);
      }
    };
    still.onerror = () => console.warn("DocMate hand still failed to load.");
    still.src = STILL_URL;

    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.src = VIDEO_URL;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.loop = false;
    video.setAttribute("aria-hidden", "true");
    video.style.cssText = "position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none";
    document.body.appendChild(video);

    const scratch = document.createElement("canvas");
    scratch.width = CAPTURE_WIDTH;
    scratch.height = CAPTURE_HEIGHT;
    const scratchContext = scratch.getContext("2d", { willReadFrequently: false });

    const captureFrames = () => {
      if (destroyed || video.paused || video.ended || frames.length >= FRAME_COUNT) return;
      if (video.readyState >= 2 && video.currentTime - lastCaptureTime >= 0.068) {
        try {
          scratchContext.drawImage(video, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
          frames.push(makeTexture(gl, scratch));
          lastCaptureTime = video.currentTime;
        } catch (error) {
          console.warn("DocMate could not cache a hand frame (check video CORS):", error);
          return;
        }
      }
      captureRaf = requestAnimationFrame(captureFrames);
    };

    const startVideo = () => {
      if (videoStarted || reducedMotion || destroyed) return;
      videoStarted = true;
      video.play().then(() => {
        captureRaf = requestAnimationFrame(captureFrames);
      }).catch(() => {
        videoStarted = false;
      });
    };

    video.addEventListener("ended", () => {
      if (captureRaf) cancelAnimationFrame(captureRaf);
    });

    const handlePointerMove = (event) => {
      hasPointer = true;
      pointerInside = true;
      lastPointerTime = performance.now();
      pointerX = Math.max(0, Math.min(1, event.clientX / window.innerWidth));
      pointerY = Math.max(0, Math.min(1, event.clientY / window.innerHeight));
      if (!videoStarted) startVideo();
    };
    const handlePointerLeave = () => { pointerInside = false; lastPointerTime = 0; };
    const handlePointerDown = () => { if (!videoStarted) startVideo(); };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);

    const render = (now) => {
      if (destroyed) return;
      const delta = Math.min(0.05, (now - previousTime) / 1000);
      previousTime = now;
      const idle = reducedMotion || !hasPointer || !pointerInside || !lastPointerTime || now - lastPointerTime > 4000;
      const desiredX = idle ? 0.5 + 0.34 * Math.sin(now / 1000 * 0.7) : pointerX;
      const desiredY = idle ? 0.5 + 0.2 * Math.sin(now / 1000 * 0.45) : pointerY;
      const follow = 1 - Math.exp(-(idle ? 2.2 : 7) * delta);
      smoothX += (desiredX - smoothX) * follow;
      smoothY += (desiredY - smoothY) * follow;

      const x = Math.max(0, Math.min(1, smoothX));
      targetFrame = x <= 0.5 ? x * 0.72 : 0.36 + (x - 0.5) * 1.28;
      const poseFollow = 1 - Math.exp(-9 * delta);
      currentFrame += (targetFrame - currentFrame) * poseFollow;

      const nx = smoothX - 0.5;
      const ny = smoothY - 0.5;
      wrapper.style.transform = `translate3d(${-nx * 12.8}px, ${-ny * 6.4}px, 0) rotateX(${-ny * 3.5}deg) rotateZ(${nx * 2.2}deg)`;

      const textureIndex = Math.max(0, Math.min(frames.length - 1, Math.round(currentFrame * Math.max(0, frames.length - 1))));
      const texture = frames.length ? frames[textureIndex] : stillTexture;
      if (texture) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    if (!reducedMotion) {
      video.addEventListener("loadeddata", startVideo, { once: true });
      video.load();
    }

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(captureRaf);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
      if (stillTexture) gl.deleteTexture(stillTexture);
      frames.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className="hand-cursor-wrap" ref={wrapRef} aria-label="Interactive 3D document assistant illustration">
      <canvas ref={canvasRef} className="hand-cursor-canvas" width="660" height="880" />
      <span className="hand-cursor-hint">MOVE YOUR CURSOR</span>
    </div>
  );
}
